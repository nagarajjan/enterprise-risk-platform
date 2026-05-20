from typing import Dict, Any
from app.config import active_config
from app.database import ACTIVE_RULES

def calculate_payment_risk(payment: Dict[str, Any]) -> float:
    """
    Payment Risk Score formula:
    Score = (w_amount * min(amount/2000 * 100, 100)) +
            (w_fraud * fraud_probability * 100) +
            (w_gateway_error * gateway_error_frequency * 100) +
            (w_chargeback * chargeback_history_rate * 100)
    If fraud_probability > fraud_cutoff, transaction is flagged for immediate blocking,
    resulting in a risk score bump of +30 points (max 100.0).
    """
    p = active_config.payment
    
    amount_score = min((payment.get("amount", 0.0) / 2000.0) * 100.0, 100.0)
    amount_part = p.weight_amount * amount_score
    
    fraud_part = p.weight_fraud * payment.get("fraud_probability", 0.0) * 100.0
    gateway_part = p.weight_gateway_error * payment.get("gateway_error_frequency", 0.0) * 100.0
    chargeback_part = p.weight_chargeback * payment.get("chargeback_history_rate", 0.0) * 100.0
    
    score = amount_part + fraud_part + gateway_part + chargeback_part
    
    # Fraud cutoff blocking logic
    if payment.get("fraud_probability", 0.0) > p.fraud_cutoff:
        score = max(score + 30.0, 95.0)
        
    # Process custom rules
    for rule in ACTIVE_RULES.values():
        if not rule.get("is_active", True) or rule.get("domain") != "payment":
            continue
        rule_id = rule["id"]
        if rule_id not in ["chargeback_rate", "gateway_errors"]:
            field = rule["field"]
            if field in payment:
                val = payment[field]
                rule_type = rule["rule_type"]
                w = rule["weight"]
                if rule_type == "boolean_penalty":
                    trigger = rule.get("parameters", {}).get("trigger_on_value", False)
                    if val == trigger:
                        score += w
                elif rule_type == "count_multiplier":
                    score += val * w
                    
    return min(max(score, 0.0), 100.0)

def get_payment_risk_tier(score: float, fraud_prob: float) -> str:
    p = active_config.payment
    if fraud_prob > p.fraud_cutoff:
        return "BLOCKED"
    elif score < 35.0:
        return "LOW"
    elif score < 70.0:
        return "MEDIUM"
    return "HIGH"
