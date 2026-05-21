import random
from datetime import datetime
from typing import Dict, Any, List

# In-Memory Database State

VENDORS: List[Dict[str, Any]] = [
    {"id": "V01", "name": "CloudSphere Solutions", "vulnerability_score": 12.5, "soc2_certified": True, "iso27001_certified": True, "sla_compliance_rate": 0.99, "incident_history_count": 0},
    {"id": "V02", "name": "NetFlow Infrastructure", "vulnerability_score": 45.0, "soc2_certified": True, "iso27001_certified": False, "sla_compliance_rate": 0.94, "incident_history_count": 1},
    {"id": "V03", "name": "DevLink LLC", "vulnerability_score": 78.2, "soc2_certified": False, "iso27001_certified": False, "sla_compliance_rate": 0.88, "incident_history_count": 3},
    {"id": "V04", "name": "Apex Logistics Services", "vulnerability_score": 22.0, "soc2_certified": True, "iso27001_certified": True, "sla_compliance_rate": 0.97, "incident_history_count": 0},
    {"id": "V05", "name": "BioPharma Integrators", "vulnerability_score": 58.6, "soc2_certified": False, "iso27001_certified": True, "sla_compliance_rate": 0.91, "incident_history_count": 2},
    {"id": "V06", "name": "ZettaByte Data Host", "vulnerability_score": 88.0, "soc2_certified": False, "iso27001_certified": False, "sla_compliance_rate": 0.82, "incident_history_count": 5},
    {"id": "V07", "name": "Prime HR Solutions", "vulnerability_score": 19.5, "soc2_certified": True, "iso27001_certified": False, "sla_compliance_rate": 0.96, "incident_history_count": 0},
    {"id": "V08", "name": "Omni Security Agency", "vulnerability_score": 31.2, "soc2_certified": True, "iso27001_certified": True, "sla_compliance_rate": 0.98, "incident_history_count": 1},
    {"id": "V09", "name": "Quantum Hosting Corp", "vulnerability_score": 67.4, "soc2_certified": False, "iso27001_certified": False, "sla_compliance_rate": 0.85, "incident_history_count": 4},
    {"id": "V10", "name": "Intellect Outsourcing", "vulnerability_score": 41.5, "soc2_certified": True, "iso27001_certified": False, "sla_compliance_rate": 0.93, "incident_history_count": 2},
    {"id": "V11", "name": "EcoGrid Utilities", "vulnerability_score": 15.0, "soc2_certified": True, "iso27001_certified": True, "sla_compliance_rate": 0.99, "incident_history_count": 0},
    {"id": "V12", "name": "Matrix Software Lab", "vulnerability_score": 82.5, "soc2_certified": False, "iso27001_certified": False, "sla_compliance_rate": 0.89, "incident_history_count": 6}
]

EMPLOYEES: List[Dict[str, Any]] = [
    {"id": "E01", "name": "Alice Vance", "login_anomalies_count": 0, "access_violations_count": 0, "operational_errors_rate": 0.02, "exfiltration_triggers_count": 0, "relative_sales_same_address_count": 0},
    {"id": "E02", "name": "Bob Thorne", "login_anomalies_count": 3, "access_violations_count": 1, "operational_errors_rate": 0.12, "exfiltration_triggers_count": 1, "relative_sales_same_address_count": 1},
    {"id": "E03", "name": "Charlie Miller", "login_anomalies_count": 8, "access_violations_count": 4, "operational_errors_rate": 0.28, "exfiltration_triggers_count": 3, "relative_sales_same_address_count": 3},
    {"id": "E04", "name": "Diana Prince", "login_anomalies_count": 1, "access_violations_count": 0, "operational_errors_rate": 0.05, "exfiltration_triggers_count": 0, "relative_sales_same_address_count": 0},
    {"id": "E05", "name": "Ethan Hunt", "login_anomalies_count": 12, "access_violations_count": 7, "operational_errors_rate": 0.45, "exfiltration_triggers_count": 6, "relative_sales_same_address_count": 5},
    {"id": "E06", "name": "Fiona Gallagher", "login_anomalies_count": 4, "access_violations_count": 2, "operational_errors_rate": 0.15, "exfiltration_triggers_count": 1, "relative_sales_same_address_count": 2},
    {"id": "E07", "name": "George Smith", "login_anomalies_count": 0, "access_violations_count": 0, "operational_errors_rate": 0.04, "exfiltration_triggers_count": 0, "relative_sales_same_address_count": 0},
    {"id": "E08", "name": "Hannah Abbott", "login_anomalies_count": 2, "access_violations_count": 1, "operational_errors_rate": 0.08, "exfiltration_triggers_count": 0, "relative_sales_same_address_count": 0},
    {"id": "E09", "name": "Ian Malcolm", "login_anomalies_count": 7, "access_violations_count": 3, "operational_errors_rate": 0.22, "exfiltration_triggers_count": 2, "relative_sales_same_address_count": 2},
    {"id": "E10", "name": "Julia Roberts", "login_anomalies_count": 1, "access_violations_count": 0, "operational_errors_rate": 0.03, "exfiltration_triggers_count": 0, "relative_sales_same_address_count": 0},
    {"id": "E11", "name": "Kevin Bacon", "login_anomalies_count": 5, "access_violations_count": 2, "operational_errors_rate": 0.18, "exfiltration_triggers_count": 2, "relative_sales_same_address_count": 1},
    {"id": "E12", "name": "Laura Croft", "login_anomalies_count": 9, "access_violations_count": 5, "operational_errors_rate": 0.35, "exfiltration_triggers_count": 4, "relative_sales_same_address_count": 4}
]

TRANSACTIONS: List[Dict[str, Any]] = [
    {"id": "TX101", "entity_name": "Global Invest Inc", "velocity_threshold_breach_rate": 0.10, "round_trip_count": 0, "high_risk_jurisdiction_flag": False, "pep_status": False, "amount": 45000.0},
    {"id": "TX102", "entity_name": "Vance & Partners", "velocity_threshold_breach_rate": 0.45, "round_trip_count": 1, "high_risk_jurisdiction_flag": False, "pep_status": True, "amount": 120000.0},
    {"id": "TX103", "entity_name": "Zenith Holding Co", "velocity_threshold_breach_rate": 0.85, "round_trip_count": 4, "high_risk_jurisdiction_flag": True, "pep_status": False, "amount": 340000.0},
    {"id": "TX104", "entity_name": "Apex Trade LLC", "velocity_threshold_breach_rate": 0.05, "round_trip_count": 0, "high_risk_jurisdiction_flag": False, "pep_status": False, "amount": 15000.0},
    {"id": "TX105", "entity_name": "Capital Flow Group", "velocity_threshold_breach_rate": 0.60, "round_trip_count": 2, "high_risk_jurisdiction_flag": True, "pep_status": True, "amount": 210000.0},
    {"id": "TX106", "entity_name": "Eastern Shield Trust", "velocity_threshold_breach_rate": 0.75, "round_trip_count": 3, "high_risk_jurisdiction_flag": True, "pep_status": False, "amount": 185000.0},
    {"id": "TX107", "entity_name": "Swift Exchange Corp", "velocity_threshold_breach_rate": 0.20, "round_trip_count": 0, "high_risk_jurisdiction_flag": False, "pep_status": False, "amount": 55000.0},
    {"id": "TX108", "entity_name": "Biscayne Bay Imports", "velocity_threshold_breach_rate": 0.35, "round_trip_count": 1, "high_risk_jurisdiction_flag": False, "pep_status": False, "amount": 95000.0},
    {"id": "TX109", "entity_name": "Summit Consulting", "velocity_threshold_breach_rate": 0.90, "round_trip_count": 5, "high_risk_jurisdiction_flag": False, "pep_status": True, "amount": 420000.0},
    {"id": "TX110", "entity_name": "Nexus Trade Ventures", "velocity_threshold_breach_rate": 0.30, "round_trip_count": 0, "high_risk_jurisdiction_flag": True, "pep_status": False, "amount": 75000.0},
    {"id": "TX111", "entity_name": "Silverline Capital", "velocity_threshold_breach_rate": 0.15, "round_trip_count": 0, "high_risk_jurisdiction_flag": False, "pep_status": False, "amount": 32000.0},
    {"id": "TX112", "entity_name": "Lighthouse Holdings", "velocity_threshold_breach_rate": 0.80, "round_trip_count": 4, "high_risk_jurisdiction_flag": True, "pep_status": True, "amount": 290000.0}
]

PAYMENTS: List[Dict[str, Any]] = [
    {"id": "PM201", "customer_name": "John Doe", "amount": 250.00, "fraud_probability": 0.02, "gateway_error_frequency": 0.01, "chargeback_history_rate": 0.00},
    {"id": "PM202", "customer_name": "Jane Smith", "amount": 1800.00, "fraud_probability": 0.42, "gateway_error_frequency": 0.15, "chargeback_history_rate": 0.05},
    {"id": "PM203", "customer_name": "Robert Johnson", "amount": 4500.00, "fraud_probability": 0.88, "gateway_error_frequency": 0.40, "chargeback_history_rate": 0.22},
    {"id": "PM204", "customer_name": "Emily Davis", "amount": 120.00, "fraud_probability": 0.05, "gateway_error_frequency": 0.00, "chargeback_history_rate": 0.00},
    {"id": "PM205", "customer_name": "William Martinez", "amount": 2900.00, "fraud_probability": 0.65, "gateway_error_frequency": 0.25, "chargeback_history_rate": 0.10},
    {"id": "PM206", "customer_name": "Patricia Taylor", "amount": 3800.00, "fraud_probability": 0.79, "gateway_error_frequency": 0.35, "chargeback_history_rate": 0.18},
    {"id": "PM207", "customer_name": "Michael Brown", "amount": 450.00, "fraud_probability": 0.08, "gateway_error_frequency": 0.02, "chargeback_history_rate": 0.01},
    {"id": "PM208", "customer_name": "Linda Wilson", "amount": 950.00, "fraud_probability": 0.18, "gateway_error_frequency": 0.08, "chargeback_history_rate": 0.03},
    {"id": "PM209", "customer_name": "James Thomas", "amount": 5000.00, "fraud_probability": 0.92, "gateway_error_frequency": 0.50, "chargeback_history_rate": 0.30},
    {"id": "PM210", "customer_name": "Elizabeth Garcia", "amount": 1100.00, "fraud_probability": 0.35, "gateway_error_frequency": 0.12, "chargeback_history_rate": 0.04},
    {"id": "PM211", "customer_name": "David Anderson", "amount": 320.00, "fraud_probability": 0.03, "gateway_error_frequency": 0.01, "chargeback_history_rate": 0.00},
    {"id": "PM212", "customer_name": "Jennifer Taylor", "amount": 4200.00, "fraud_probability": 0.84, "gateway_error_frequency": 0.30, "chargeback_history_rate": 0.25}
]

SIMULATION_LOGS: List[Dict[str, Any]] = [
    {"timestamp": datetime.now().isoformat(), "severity": "INFO", "message": "Risk Engine initiated. Simulated database loaded.", "domain": "system"}
]

# --- Dynamic Rule Store (In-Memory) ---
# Default active rules
ACTIVE_RULES: Dict[str, Dict[str, Any]] = {
    "vendor_vuln": {
        "id": "vendor_vuln",
        "domain": "vendor",
        "name": "Security Vulnerability Score",
        "description": "Risk weight allocated to third-party vulnerability scans",
        "rule_type": "numeric_scale",
        "field": "vulnerability_score",
        "weight": 0.40,
        "parameters": {"max_value": 100.0},
        "is_active": True
    },
    "soc2_missing": {
        "id": "soc2_missing",
        "domain": "vendor",
        "name": "SOC2 Certified Penalty",
        "description": "Deducts compliance rating when SOC2 audit certification is absent",
        "rule_type": "boolean_penalty",
        "field": "soc2_certified",
        "weight": 15.0,
        "parameters": {"trigger_on_value": False},
        "is_active": True
    },
    "iso_missing": {
        "id": "iso_missing",
        "domain": "vendor",
        "name": "ISO 27001 Certified Penalty",
        "description": "Deducts compliance rating when ISO 27001 audit certification is absent",
        "rule_type": "boolean_penalty",
        "field": "iso27001_certified",
        "weight": 15.0,
        "parameters": {"trigger_on_value": False},
        "is_active": True
    },
    "sla_compliance": {
        "id": "sla_compliance",
        "domain": "vendor",
        "name": "SLA Deviation Factor",
        "description": "Evaluates failure rates against operational SLA contract targets",
        "rule_type": "numeric_scale",
        "field": "sla_compliance_rate",
        "weight": 0.30,
        "parameters": {"max_value": 1.0},
        "is_active": True
    },
    "vendor_incidents": {
        "id": "vendor_incidents",
        "domain": "vendor",
        "name": "Vendor Breach Incidents",
        "description": "Calculates risk multipliers for historic cybersecurity events",
        "rule_type": "count_multiplier",
        "field": "incident_history_count",
        "weight": 15.0,
        "parameters": {"max_value": 100.0},
        "is_active": True
    },
    
    # Internal Risk Rules
    "login_anomalies": {
        "id": "login_anomalies",
        "domain": "internal",
        "name": "Off-hours login anomalies",
        "description": "Identifies credential usage anomalies outside standard operating time windows",
        "rule_type": "count_multiplier",
        "field": "login_anomalies_count",
        "weight": 12.0,
        "parameters": {"max_value": 100.0},
        "is_active": True
    },
    "access_violations": {
        "id": "access_violations",
        "domain": "internal",
        "name": "Restricted folder access violation",
        "description": "Flags directory scanning or database queries inside restricted file categories",
        "rule_type": "count_multiplier",
        "field": "access_violations_count",
        "weight": 20.0,
        "parameters": {"max_value": 100.0},
        "is_active": True
    },
    "exfil_triggers": {
        "id": "exfil_triggers",
        "domain": "internal",
        "name": "Data exfiltration indicators",
        "description": "Tracks large file extractions, USB inserts, or cloud storage syncing activities",
        "rule_type": "count_multiplier",
        "field": "exfiltration_triggers_count",
        "weight": 25.0,
        "parameters": {"max_value": 100.0},
        "is_active": True
    },
    "internal_fraud_relative_sale": {
        "id": "internal_fraud_relative_sale",
        "domain": "internal",
        "name": "Employee Sales to Relatives (Same Address)",
        "description": "Flags insider fraud when products are sold to relatives at the employee's residential address",
        "rule_type": "count_multiplier",
        "field": "relative_sales_same_address_count",
        "weight": 18.0,
        "parameters": {"max_value": 100.0},
        "is_active": True
    },
    
    # AML Rules
    "velocity_breach": {
        "id": "velocity_breach",
        "domain": "aml",
        "name": "Transfer Velocity Breach",
        "description": "Detects high frequency, large-volume wire activity matching structuring profiles",
        "rule_type": "numeric_scale",
        "field": "velocity_threshold_breach_rate",
        "weight": 40.0,
        "parameters": {"max_value": 1.0},
        "is_active": True
    },
    "roundtrip_transfers": {
        "id": "roundtrip_transfers",
        "domain": "aml",
        "name": "Cyclic round-trip flow of funds",
        "description": "Flags recurrent cyclic flow transfers without active merchant justifications",
        "rule_type": "count_multiplier",
        "field": "round_trip_count",
        "weight": 20.0,
        "parameters": {"max_value": 100.0},
        "is_active": True
    },
    "pep_premium": {
        "id": "pep_premium",
        "domain": "aml",
        "name": "PEP Account Premium",
        "description": "Flags transaction originators matching known Politically Exposed Persons registry",
        "rule_type": "boolean_penalty",
        "field": "pep_status",
        "weight": 30.0,
        "parameters": {"trigger_on_value": True},
        "is_active": True
    },
    "jurisdiction_penalty": {
        "id": "jurisdiction_penalty",
        "domain": "aml",
        "name": "High-risk location penalty",
        "description": "Escalates risk when entities wire capital into high-risk/FATF grey-listed zones",
        "rule_type": "boolean_penalty",
        "field": "high_risk_jurisdiction_flag",
        "weight": 25.0,
        "parameters": {"trigger_on_value": True},
        "is_active": True
    },
    
    # Payment Rules
    "chargeback_rate": {
        "id": "chargeback_rate",
        "domain": "payment",
        "name": "Merchant chargeback profile",
        "description": "Assesses chargeback request frequencies against merchant average standard deviations",
        "rule_type": "numeric_scale",
        "field": "chargeback_history_rate",
        "weight": 20.0,
        "parameters": {"max_value": 1.0},
        "is_active": True
    },
    "gateway_errors": {
        "id": "gateway_errors",
        "domain": "payment",
        "name": "Gateway error code velocity",
        "description": "Flags rapid successive transaction failures suggesting credit card testing bots",
        "rule_type": "numeric_scale",
        "field": "gateway_error_frequency",
        "weight": 20.0,
        "parameters": {"max_value": 1.0},
        "is_active": True
    }
}

# --- Event Simulation Engine ---

def simulate_live_event() -> Dict[str, Any]:
    """
    Simulates a live security anomaly or payment event on a random record.
    Increments metrics and logs it in the telemetry list.
    """
    domain = random.choice(["vendor", "internal", "aml", "payment"])
    timestamp = datetime.now().isoformat()
    
    if domain == "vendor":
        vendor = random.choice(VENDORS)
        change_type = random.choice(["incident", "vulnerability"])
        if change_type == "incident":
            vendor["incident_history_count"] += 1
            msg = f"ALERT: SLA Breach / Security Incident recorded on Vendor {vendor['id']} ({vendor['name']}). Incident count: {vendor['incident_history_count']}"
            severity = "CRITICAL"
        else:
            vendor["vulnerability_score"] = min(vendor["vulnerability_score"] + random.uniform(5.0, 15.0), 100.0)
            msg = f"WARNING: Internal vulnerability scanning detected new CVEs on Vendor {vendor['id']} ({vendor['name']}). Vulnerability Score: {vendor['vulnerability_score']:.1f}"
            severity = "WARNING"
            
    elif domain == "internal":
        employee = random.choice(EMPLOYEES)
        change_type = random.choice(["access", "login", "exfil", "relative_sale"])
        if change_type == "access":
            employee["access_violations_count"] += 1
            msg = f"ALERT: Access Violation: Employee {employee['id']} ({employee['name']}) attempted querying restricted database schema."
            severity = "WARNING"
        elif change_type == "exfil":
            employee["exfiltration_triggers_count"] += 2
            msg = f"CRITICAL: Exfiltration trigger: Large data sync from USB device detected on terminal E-{employee['id']} ({employee['name']})."
            severity = "CRITICAL"
        elif change_type == "relative_sale":
            employee["relative_sales_same_address_count"] = employee.get("relative_sales_same_address_count", 0) + 1
            msg = f"CRITICAL: Internal Fraud Alert: Employee {employee['id']} ({employee['name']}) logged a sales transaction to a relative residing at the same residential address."
            severity = "CRITICAL"
        else:
            employee["login_anomalies_count"] += 1
            msg = f"INFO: Anomaly: Off-hours login recorded for employee {employee['name']} from unexpected IP subnet."
            severity = "INFO"
            
    elif domain == "aml":
        tx = random.choice(TRANSACTIONS)
        change_type = random.choice(["velocity", "roundtrip"])
        if change_type == "velocity":
            tx["velocity_threshold_breach_rate"] = min(tx["velocity_threshold_breach_rate"] + 0.15, 1.0)
            tx["amount"] += random.uniform(5000, 30000)
            msg = f"WARNING: AML wire velocity breach detected on transaction account {tx['id']} ({tx['entity_name']}). Cumulative 3hr transfer: ${tx['amount']:,.2f}"
            severity = "WARNING"
        else:
            tx["round_trip_count"] += 1
            msg = f"ALERT: Transaction structure anomaly: Cyclic fund routing detected on AML account {tx['id']} ({tx['entity_name']}). Round trips: {tx['round_trip_count']}"
            severity = "CRITICAL"
            
    else:  # payment
        pm = random.choice(PAYMENTS)
        change_type = random.choice(["fraud", "gateway"])
        if change_type == "fraud":
            pm["fraud_probability"] = min(pm["fraud_probability"] + random.uniform(0.1, 0.25), 1.0)
            pm["amount"] += random.uniform(200, 1000)
            msg = f"WARNING: Payment fraud probability score updated for {pm['customer_name']} (PMID: {pm['id']}) via device fingerprinting match. Score: {pm['fraud_probability']:.2f}"
            severity = "WARNING"
        else:
            pm["gateway_error_frequency"] = min(pm["gateway_error_frequency"] + 0.2, 1.0)
            msg = f"ALERT: Merchant payment gateway error velocity spike detected for client card {pm['id']} ({pm['customer_name']}). Error rate: {pm['gateway_error_frequency']:.1%}"
            severity = "CRITICAL"
            
    log_entry = {
        "timestamp": timestamp,
        "severity": severity,
        "message": msg,
        "domain": domain
    }
    
    SIMULATION_LOGS.insert(0, log_entry)
    # Keep logs capped at 100 entries
    if len(SIMULATION_LOGS) > 100:
        SIMULATION_LOGS.pop()
        
    return log_entry
