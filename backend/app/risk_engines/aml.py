from typing import Dict, Any
from app.config import active_config
from app.database import ACTIVE_RULES

def calculate_aml_risk(transaction: Dict[str, Any]) -> float:
    """
    AML Risk Score formula:
    Score = (w_velocity * velocity_threshold_breach_rate * 100) +
            (w_roundtrip * round_trip_count * 20) +
            (pep_penalty if pep_status) +
            (jurisdiction_penalty if high_risk_jurisdiction_flag) +
            (15.0 velocity_ceiling_breach if amount > velocity_ceiling)
    Clamped between 0.0 and 100.0.
    """
    a = active_config.aml
    
    velocity_part = a.weight_velocity * transaction.get("velocity_threshold_breach_rate", 0.0) * 100.0
    roundtrip_part = a.weight_roundtrip * transaction.get("round_trip_count", 0) * 20.0
    
    penalty = 0.0
    if transaction.get("pep_status", False):
        penalty += a.penalty_pep
    if transaction.get("high_risk_jurisdiction_flag", False):
        penalty += a.penalty_jurisdiction
        
    # Velocity ceiling logic
    if transaction.get("amount", 0.0) > a.velocity_ceiling:
        penalty += 15.0
        
    score = velocity_part + roundtrip_part + penalty
    
    # Process custom rules
    for rule in ACTIVE_RULES.values():
        if not rule.get("is_active", True) or rule.get("domain") != "aml":
            continue
        rule_id = rule["id"]
        if rule_id not in ["velocity_breach", "roundtrip_transfers", "pep_premium", "jurisdiction_penalty"]:
            field = rule["field"]
            if field in transaction:
                val = transaction[field]
                rule_type = rule["rule_type"]
                w = rule["weight"]
                if rule_type == "boolean_penalty":
                    trigger = rule.get("parameters", {}).get("trigger_on_value", False)
                    if val == trigger:
                        score += w
                elif rule_type == "count_multiplier":
                    score += val * w
                    
    return min(max(score, 0.0), 100.0)

def get_aml_risk_tier(score: float) -> str:
    if score < 35.0:
        return "LOW"
    elif score < 70.0:
        return "MEDIUM"
    return "HIGH"
