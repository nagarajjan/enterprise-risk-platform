from typing import Dict, Any, List
from app.config import active_config
from app.database import ACTIVE_RULES

def calculate_vendor_risk(vendor: Dict[str, Any]) -> float:
    """
    Vendor Risk Score formula:
    Score = (w_vuln * vulnerability_score) + 
            (w_sla * (1 - sla_compliance_rate) * 100) + 
            (w_incidents * min(incident_history_count * 15, 100)) + 
            (soc2_penalty if not soc2_certified) + 
            (iso_penalty if not iso27001_certified)
    Clamped between 0.0 and 100.0.
    """
    v = active_config.vendor
    
    # Base computations
    vuln_part = v.weight_vuln * vendor.get("vulnerability_score", 0.0)
    
    sla_dev = max(0.0, 1.0 - vendor.get("sla_compliance_rate", 1.0))
    sla_part = v.weight_sla * sla_dev * 100.0
    
    incidents = vendor.get("incident_history_count", 0)
    incidents_part = v.weight_incidents * min(incidents * 15.0, 100.0)
    
    penalty = 0.0
    if not vendor.get("soc2_certified", True):
        penalty += v.penalty_soc2
    if not vendor.get("iso27001_certified", True):
        penalty += v.penalty_iso27001
        
    score = vuln_part + sla_part + incidents_part + penalty
    
    # Process any injected dynamic rules not covered in standard parameters
    # to demonstrate dynamic rule injection execution
    for rule in ACTIVE_RULES.values():
        if not rule.get("is_active", True) or rule.get("domain") != "vendor":
            continue
        # If there is a rule whose ID is NOT part of standard metrics, we can add it
        rule_id = rule["id"]
        if rule_id not in ["vendor_vuln", "soc2_missing", "iso_missing", "sla_compliance", "vendor_incidents"]:
            field = rule["field"]
            if field in vendor:
                val = vendor[field]
                rule_type = rule["rule_type"]
                w = rule["weight"]
                if rule_type == "boolean_penalty":
                    trigger = rule.get("parameters", {}).get("trigger_on_value", False)
                    if val == trigger:
                        score += w
                elif rule_type == "count_multiplier":
                    score += val * w
                    
    return min(max(score, 0.0), 100.0)

def get_vendor_risk_tier(score: float) -> str:
    if score < 35.0:
        return "LOW"
    elif score < 70.0:
        return "MEDIUM"
    return "HIGH"
