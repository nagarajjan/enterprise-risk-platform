from pydantic_settings import BaseSettings
from pydantic import BaseModel, Field
from typing import Dict, Any

class VendorRiskParams(BaseModel):
    weight_vuln: float = Field(0.40, description="Weight for vulnerability score (0-100)")
    weight_sla: float = Field(0.30, description="Weight for SLA compliance rate deviation")
    weight_incidents: float = Field(0.30, description="Weight for incident history")
    penalty_soc2: float = Field(15.0, description="Score penalty for missing SOC2 certification")
    penalty_iso27001: float = Field(15.0, description="Score penalty for missing ISO27001 certification")

class InternalRiskParams(BaseModel):
    weight_login: float = Field(0.20, description="Weight for login anomalies count")
    weight_access: float = Field(0.30, description="Weight for database access violations")
    weight_exfil: float = Field(0.30, description="Weight for data exfiltration triggers")
    weight_errors: float = Field(0.20, description="Weight for operational error rates")

class AmlRiskParams(BaseModel):
    weight_velocity: float = Field(0.40, description="Weight for transaction velocity breach rates")
    weight_roundtrip: float = Field(0.30, description="Weight for fund round-tripping counts")
    penalty_jurisdiction: float = Field(25.0, description="Penalty for transaction destination in high-risk jurisdictions")
    penalty_pep: float = Field(30.0, description="Premium added for Politically Exposed Person status")
    velocity_ceiling: float = Field(10000.0, description="The cash velocity limit in dollars above which velocity breaches trigger")

class PaymentRiskParams(BaseModel):
    weight_amount: float = Field(0.20, description="Weight for purchase amount risk")
    weight_fraud: float = Field(0.40, description="Weight for fraud probability (0.0-1.0)")
    weight_gateway_error: float = Field(0.20, description="Weight for payment gateway API error frequencies")
    weight_chargeback: float = Field(0.20, description="Weight for customer chargeback rates")
    fraud_cutoff: float = Field(0.75, description="Fraud probability threshold above which payments are blocked")

class GlobalRiskConfig(BaseModel):
    vendor: VendorRiskParams = Field(default_factory=VendorRiskParams)
    internal: InternalRiskParams = Field(default_factory=InternalRiskParams)
    aml: AmlRiskParams = Field(default_factory=AmlRiskParams)
    payment: PaymentRiskParams = Field(default_factory=PaymentRiskParams)

# Global active configuration in memory
active_config = GlobalRiskConfig()

def update_global_config(data: Dict[str, Any]):
    """
    Safely update dynamic parameter values in memory.
    """
    global active_config
    
    if "vendor" in data:
        active_config.vendor = VendorRiskParams(**{**active_config.vendor.dict(), **data["vendor"]})
    if "internal" in data:
        active_config.internal = InternalRiskParams(**{**active_config.internal.dict(), **data["internal"]})
    if "aml" in data:
        active_config.aml = AmlRiskParams(**{**active_config.aml.dict(), **data["aml"]})
    if "payment" in data:
        active_config.payment = PaymentRiskParams(**{**active_config.payment.dict(), **data["payment"]})
    
    return active_config
