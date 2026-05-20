from typing import Dict, Any
from app.config import active_config
from app.database import ACTIVE_RULES

def calculate_internal_risk(employee: Dict[str, Any]) -> float:
    """
    Internal Risk Score formula:
    Score = (w_login * login_anomalies_count * 12) +
            (w_access * access_violations_count * 20) +
            (w_exfil * exfiltration_triggers_count * 25) +
            (w_errors * operational_errors_rate * 100)
    Clamped between 0.0 and 100.0.
    """
    c = active_config.internal
    
    login_part = c.weight_login * employee.get("login_anomalies_count", 0) * 12.0
    access_part = c.weight_access * employee.get("access_violations_count", 0) * 20.0
    exfil_part = c.weight_exfil * employee.get("exfiltration_triggers_count", 0) * 25.0
    errors_part = c.weight_errors * employee.get("operational_errors_rate", 0.0) * 100.0
    
    score = login_part + access_part + exfil_part + errors_part
    
    # Process custom rules
    for rule in ACTIVE_RULES.values():
        if not rule.get("is_active", True) or rule.get("domain") != "internal":
            continue
        rule_id = rule["id"]
        if rule_id not in ["login_anomalies", "access_violations", "exfil_triggers"]:
            field = rule["field"]
            if field in employee:
                val = employee[field]
                rule_type = rule["rule_type"]
                w = rule["weight"]
                if rule_type == "boolean_penalty":
                    trigger = rule.get("parameters", {}).get("trigger_on_value", False)
                    if val == trigger:
                        score += w
                elif rule_type == "count_multiplier":
                    score += val * w
                    
    return min(max(score, 0.0), 100.0)

def get_internal_risk_tier(score: float) -> str:
    if score < 35.0:
        return "LOW"
    elif score < 70.0:
        return "MEDIUM"
    return "HIGH"
