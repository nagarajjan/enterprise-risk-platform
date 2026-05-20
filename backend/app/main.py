from fastapi import FastAPI, APIRouter, HTTPException, Response, status, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
import io
import json
from datetime import datetime
from typing import List, Dict, Any, Optional

# Core imports
from app.config import active_config, update_global_config, GlobalRiskConfig
from app.database import (
    VENDORS, EMPLOYEES, TRANSACTIONS, PAYMENTS, SIMULATION_LOGS, 
    ACTIVE_RULES, simulate_live_event
)
from app.schemas import (
    RiskRuleCreate, RiskRuleUpdate, RiskRuleResponse,
    GlobalRiskConfigUpdate, DashboardOverviewResponse,
    DomainOverviewMetrics, TelemetryLogResponse
)

# Engines
from app.risk_engines.vendor import calculate_vendor_risk, get_vendor_risk_tier
from app.risk_engines.internal import calculate_internal_risk, get_internal_risk_tier
from app.risk_engines.aml import calculate_aml_risk, get_aml_risk_tier
from app.risk_engines.payment import calculate_payment_risk, get_payment_risk_tier

# Report utilities
from app.utils.reporting import generate_csv_report, generate_pdf_report

app = FastAPI(
    title="Enterprise Risk Management (ERM) Platform API",
    version="1.0.0",
    description="Secure calculation engine supporting Vendor, Internal, AML, and Payment Risk calculations."
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    """
    Root endpoint providing system status and directions to interactive documentation.
    """
    return {
        "status": "online",
        "service": "Enterprise Risk Management (ERM) Platform API",
        "version": "1.0.0",
        "documentation": "/docs",
        "engine": "FastAPI/Uvicorn",
        "supported_domains": ["vendor", "internal", "aml", "payment"]
    }

# --- Dynamic Parameter Config Endpoints ---

@app.get("/api/config", response_model=GlobalRiskConfig)
def get_configuration():
    """
    Fetch the currently active parameters and weights across all domains.
    """
    return active_config

@app.post("/api/config/update", response_model=GlobalRiskConfig)
def update_configuration(payload: GlobalRiskConfigUpdate):
    """
    Modify parameters or weight sliders and trigger dynamic calculation updates.
    """
    # Exclude unset values to selectively update parameters
    update_data = payload.dict(exclude_unset=True)
    update_global_config(update_data)
    return active_config

# --- Dynamic Risk Rules (CRUD) ---

@app.post("/api/config/rules", response_model=RiskRuleResponse, status_code=status.HTTP_201_CREATED)
def create_risk_rule(payload: RiskRuleCreate):
    """
    1. Create: Inject a new risk rule or category into the engine dynamically.
    """
    if payload.domain not in ["vendor", "internal", "aml", "payment"]:
        raise HTTPException(
            status_code=400, 
            detail="Invalid domain. Must be 'vendor', 'internal', 'aml', or 'payment'."
        )
    if payload.rule_type not in ["boolean_penalty", "numeric_scale", "count_multiplier"]:
        raise HTTPException(
            status_code=400, 
            detail="Invalid rule_type. Must be 'boolean_penalty', 'numeric_scale', or 'count_multiplier'."
        )
    if payload.id in ACTIVE_RULES:
        raise HTTPException(
            status_code=400, 
            detail=f"Rule ID '{payload.id}' already exists."
        )

    rule_data = payload.dict()
    rule_data["parameters"] = payload.parameters.dict(exclude_none=True)
    ACTIVE_RULES[payload.id] = rule_data
    return rule_data

@app.get("/api/config/rules", response_model=List[RiskRuleResponse])
def read_active_risk_rules(domain: Optional[str] = None):
    """
    2. Read: Fetch active configurations (optionally filtered by domain).
    """
    rules_list = list(ACTIVE_RULES.values())
    if domain:
        if domain not in ["vendor", "internal", "aml", "payment"]:
            raise HTTPException(status_code=400, detail="Invalid domain.")
        rules_list = [r for r in rules_list if r["domain"] == domain]
    return rules_list

@app.get("/api/config/rules/{rule_id}", response_model=RiskRuleResponse)
def read_single_risk_rule(rule_id: str):
    """
    2. Read (Single): Fetch details of a single configuration rule.
    """
    if rule_id not in ACTIVE_RULES:
        raise HTTPException(status_code=404, detail="Rule not found.")
    return ACTIVE_RULES[rule_id]

@app.put("/api/config/rules/{rule_id}", response_model=RiskRuleResponse)
def update_risk_rule(rule_id: str, payload: RiskRuleUpdate):
    """
    3. Update: Modify weights or descriptions of existing risk rules dynamically.
    """
    if rule_id not in ACTIVE_RULES:
        raise HTTPException(status_code=404, detail="Rule not found.")
    
    current_rule = ACTIVE_RULES[rule_id]
    update_data = payload.dict(exclude_unset=True)
    
    if "parameters" in update_data and update_data["parameters"] is not None:
        param_dict = payload.parameters.dict(exclude_none=True)
        current_rule["parameters"].update(param_dict)
        del update_data["parameters"]
        
    current_rule.update(update_data)
    ACTIVE_RULES[rule_id] = current_rule
    return current_rule

@app.delete("/api/config/rules/{rule_id}")
def delete_risk_rule(rule_id: str):
    """
    4. Delete: Safely archive or remove active risk rules without crashing calculation loops.
    """
    if rule_id not in ACTIVE_RULES:
        raise HTTPException(status_code=404, detail="Rule not found.")
    
    deleted_rule = ACTIVE_RULES.pop(rule_id)
    return {
        "status": "success",
        "message": f"Rule '{rule_id}' safely deleted.",
        "archived_rule": deleted_rule
    }

# --- Core Risk Retrieval & Calculation Endpoints ---

@app.get("/api/risk/overview", response_model=DashboardOverviewResponse)
def get_risk_overview():
    """
    Calculates aggregated overview statistics for the main dashboard dashboard.
    """
    # Recalculate everything on-the-fly to ensure dynamic changes immediately update
    v_scores = [calculate_vendor_risk(v) for v in VENDORS]
    i_scores = [calculate_internal_risk(e) for e in EMPLOYEES]
    a_scores = [calculate_aml_risk(t) for t in TRANSACTIONS]
    p_scores = [calculate_payment_risk(p) for p in PAYMENTS]
    
    v_avg = sum(v_scores) / len(v_scores) if v_scores else 0.0
    i_avg = sum(i_scores) / len(i_scores) if i_scores else 0.0
    a_avg = sum(a_scores) / len(a_scores) if a_scores else 0.0
    p_avg = sum(p_scores) / len(p_scores) if p_scores else 0.0
    
    # Counts
    v_high = sum(1 for s in v_scores if s >= 70.0)
    v_med = sum(1 for s in v_scores if 35.0 <= s < 70.0)
    v_low = sum(1 for s in v_scores if s < 35.0)
    
    i_high = sum(1 for s in i_scores if s >= 70.0)
    i_med = sum(1 for s in i_scores if 35.0 <= s < 70.0)
    i_low = sum(1 for s in i_scores if s < 35.0)
    
    a_high = sum(1 for s in a_scores if s >= 70.0)
    a_med = sum(1 for s in a_scores if 35.0 <= s < 70.0)
    a_low = sum(1 for s in a_scores if s < 35.0)
    
    # Include blocked count in Payment Risk High count
    p_high = sum(1 for index, s in enumerate(p_scores) if s >= 70.0 or PAYMENTS[index]["fraud_probability"] > active_config.payment.fraud_cutoff)
    p_med = sum(1 for index, s in enumerate(p_scores) if 35.0 <= s < 70.0 and not PAYMENTS[index]["fraud_probability"] > active_config.payment.fraud_cutoff)
    p_low = sum(1 for index, s in enumerate(p_scores) if s < 35.0 and not PAYMENTS[index]["fraud_probability"] > active_config.payment.fraud_cutoff)
    
    all_scores = v_scores + i_scores + a_scores + p_scores
    system_avg = sum(all_scores) / len(all_scores) if all_scores else 0.0
    total_high_alerts = v_high + i_high + a_high + p_high
    
    return {
        "vendor": DomainOverviewMetrics(average_score=v_avg, total_count=len(VENDORS), low_risk_count=v_low, medium_risk_count=v_med, high_risk_count=v_high),
        "internal": DomainOverviewMetrics(average_score=i_avg, total_count=len(EMPLOYEES), low_risk_count=i_low, medium_risk_count=i_med, high_risk_count=i_high),
        "aml": DomainOverviewMetrics(average_score=a_avg, total_count=len(TRANSACTIONS), low_risk_count=a_low, medium_risk_count=a_med, high_risk_count=a_high),
        "payment": DomainOverviewMetrics(average_score=p_avg, total_count=len(PAYMENTS), low_risk_count=p_low, medium_risk_count=p_med, high_risk_count=p_high),
        "system_wide_average": system_avg,
        "high_risk_alerts_count": total_high_alerts
    }

@app.get("/api/risk/{domain}")
def get_domain_risk_details(domain: str):
    """
    Fetch all items inside a domain alongside their on-the-fly calculated score and tier status.
    """
    if domain == "vendor":
        results = []
        for v in VENDORS:
            score = calculate_vendor_risk(v)
            results.append({
                **v,
                "risk_score": round(score, 1),
                "risk_tier": get_vendor_risk_tier(score)
            })
        return results
        
    elif domain == "internal":
        results = []
        for e in EMPLOYEES:
            score = calculate_internal_risk(e)
            results.append({
                **e,
                "risk_score": round(score, 1),
                "risk_tier": get_internal_risk_tier(score)
            })
        return results
        
    elif domain == "aml":
        results = []
        for t in TRANSACTIONS:
            score = calculate_aml_risk(t)
            results.append({
                **t,
                "risk_score": round(score, 1),
                "risk_tier": get_aml_risk_tier(score)
            })
        return results
        
    elif domain == "payment":
        results = []
        for p in PAYMENTS:
            score = calculate_payment_risk(p)
            results.append({
                **p,
                "risk_score": round(score, 1),
                "risk_tier": get_payment_risk_tier(score, p["fraud_probability"])
            })
        return results
        
    else:
        raise HTTPException(status_code=400, detail="Invalid risk domain path parameter.")

# --- Event Simulation Ticker ---

@app.post("/api/simulation/tick", response_model=TelemetryLogResponse)
def trigger_simulation_tick():
    """
    Generates a live event/anomaly tick, updates entity state, and returns the telemetry log.
    """
    log_entry = simulate_live_event()
    return log_entry

@app.get("/api/simulation/logs", response_model=List[TelemetryLogResponse])
def get_simulation_logs():
    """
    Fetch the running queue of recent simulated logs.
    """
    return SIMULATION_LOGS

# --- Dynamic Report Downloads ---

@app.get("/api/reports/download/csv")
def download_csv_report():
    """
    Compiles all computed scores into a downloadable CSV report file response.
    """
    csv_data = generate_csv_report()
    return Response(
        content=csv_data,
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=enterprise_risk_report.csv"}
    )

@app.get("/api/reports/download/pdf")
def download_pdf_report():
    """
    Compiles all computed scores and active configurations into an executive PDF report.
    """
    pdf_bytes = generate_pdf_report()
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=enterprise_risk_report.pdf"}
    )

@app.post("/api/config/upload")
async def upload_configuration_file(file: UploadFile = File(...)):
    """
    Upload a JSON configuration file to dynamically inject custom rules, 
    override weight parameters, or bulk-replace database ledgers.
    """
    if not file.filename.endswith(".json"):
        raise HTTPException(
            status_code=400,
            detail="Unsupported file format. Please upload a valid JSON (.json) file."
        )
    
    try:
        contents = await file.read()
        payload = json.loads(contents.decode("utf-8"))
    except Exception as e:
        raise HTTPException(
            status_code=400,
            detail=f"Failed to parse JSON file: {str(e)}"
        )
        
    log_messages = []
    
    # 1. Config Import (Parameter weights/penalties)
    config_data = {}
    if "config" in payload:
        config_data = payload["config"]
    else:
        # Check if keys are direct configuration keys
        for key in ["vendor", "internal", "aml", "payment"]:
            if key in payload and isinstance(payload[key], dict) and not isinstance(payload[key], list):
                config_data[key] = payload[key]
                
    if config_data:
        try:
            update_global_config(config_data)
            log_messages.append("System parameter weights and penalties updated successfully.")
        except Exception as e:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid parameter configuration payload: {str(e)}"
            )
            
    # 2. Dynamic Custom Rule Injection
    rules_list = []
    if "rules" in payload and isinstance(payload["rules"], list):
        rules_list = payload["rules"]
    elif isinstance(payload, list):
        # The file is directly a list of rules
        rules_list = payload
        
    imported_rules_count = 0
    if rules_list:
        for rule_raw in rules_list:
            try:
                # Ensure all expected keys exist, validation using RiskRuleCreate
                rule = RiskRuleCreate(**rule_raw)
                ACTIVE_RULES[rule.id] = rule.dict()
                imported_rules_count += 1
            except Exception as e:
                raise HTTPException(
                    status_code=400,
                    detail=f"Invalid rule format for rule ID '{rule_raw.get('id', 'unknown')}': {str(e)}"
                )
        if imported_rules_count > 0:
            log_messages.append(f"Successfully imported {imported_rules_count} dynamic custom risk rules.")
            
    # 3. Database Ledgers Import (Vendors, Employees, Transactions, Payments)
    db_updated = False
    if isinstance(payload, dict):
        if "vendors" in payload and isinstance(payload["vendors"], list):
            VENDORS.clear()
            VENDORS.extend(payload["vendors"])
            log_messages.append(f"Imported {len(payload['vendors'])} Vendor records.")
            db_updated = True
        if "employees" in payload and isinstance(payload["employees"], list):
            EMPLOYEES.clear()
            EMPLOYEES.extend(payload["employees"])
            log_messages.append(f"Imported {len(payload['employees'])} Employee records.")
            db_updated = True
        if "transactions" in payload and isinstance(payload["transactions"], list):
            TRANSACTIONS.clear()
            TRANSACTIONS.extend(payload["transactions"])
            log_messages.append(f"Imported {len(payload['transactions'])} AML Transaction records.")
            db_updated = True
        if "payments" in payload and isinstance(payload["payments"], list):
            PAYMENTS.clear()
            PAYMENTS.extend(payload["payments"])
            log_messages.append(f"Imported {len(payload['payments'])} Payment Gateway records.")
            db_updated = True
            
    if not log_messages:
        raise HTTPException(
            status_code=400,
            detail="JSON file did not match any recognized structures (rules list, parameter weights, or database arrays)."
        )
        
    # Append a telemetry log entry
    summary_message = " | ".join(log_messages)
    log_entry = {
        "timestamp": datetime.now().isoformat(),
        "severity": "INFO",
        "message": f"SYSTEM DATA IMPORT: {summary_message}",
        "domain": "system"
    }
    SIMULATION_LOGS.insert(0, log_entry)
    if len(SIMULATION_LOGS) > 100:
        SIMULATION_LOGS.pop()
        
    return {
        "status": "success",
        "message": "JSON portfolio data imported successfully.",
        "details": log_messages
    }

