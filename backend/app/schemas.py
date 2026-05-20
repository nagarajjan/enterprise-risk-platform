from pydantic import BaseModel, Field
from typing import Dict, Any, List, Optional

# --- Dynamic Rule Engine Schemas ---

class RuleParameters(BaseModel):
    trigger_on_value: Optional[bool] = None
    max_value: Optional[float] = None
    threshold: Optional[float] = None
    
    class Config:
        extra = "allow"

class RiskRuleCreate(BaseModel):
    id: str = Field(..., description="Unique rule ID (e.g. 'offsite_login')")
    domain: str = Field(..., description="Risk domain: vendor, internal, aml, payment")
    name: str = Field(..., description="Human-readable rule name")
    description: str = Field(..., description="Detailed description")
    rule_type: str = Field(..., description="Type of rule calculation: boolean_penalty, numeric_scale, count_multiplier")
    field: str = Field(..., description="The field in database records to evaluate")
    weight: float = Field(..., ge=0.0, description="Rule weight/penalty coefficient")
    parameters: RuleParameters = Field(default_factory=RuleParameters)
    is_active: bool = Field(default=True)

class RiskRuleUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    weight: Optional[float] = Field(None, ge=0.0)
    parameters: Optional[RuleParameters] = None
    is_active: Optional[bool] = None

class RiskRuleResponse(BaseModel):
    id: str
    domain: str
    name: str
    description: str
    rule_type: str
    field: str
    weight: float
    parameters: Dict[str, Any]
    is_active: bool

# --- Configuration Payload Schemas ---

class VendorRiskParamsUpdate(BaseModel):
    weight_vuln: Optional[float] = Field(None, ge=0.0, le=1.0)
    weight_sla: Optional[float] = Field(None, ge=0.0, le=1.0)
    weight_incidents: Optional[float] = Field(None, ge=0.0, le=1.0)
    penalty_soc2: Optional[float] = Field(None, ge=0.0)
    penalty_iso27001: Optional[float] = Field(None, ge=0.0)

class InternalRiskParamsUpdate(BaseModel):
    weight_login: Optional[float] = Field(None, ge=0.0, le=1.0)
    weight_access: Optional[float] = Field(None, ge=0.0, le=1.0)
    weight_exfil: Optional[float] = Field(None, ge=0.0, le=1.0)
    weight_errors: Optional[float] = Field(None, ge=0.0, le=1.0)

class AmlRiskParamsUpdate(BaseModel):
    weight_velocity: Optional[float] = Field(None, ge=0.0, le=1.0)
    weight_roundtrip: Optional[float] = Field(None, ge=0.0, le=1.0)
    penalty_jurisdiction: Optional[float] = Field(None, ge=0.0)
    penalty_pep: Optional[float] = Field(None, ge=0.0)
    velocity_ceiling: Optional[float] = Field(None, ge=0.0)

class PaymentRiskParamsUpdate(BaseModel):
    weight_amount: Optional[float] = Field(None, ge=0.0, le=1.0)
    weight_fraud: Optional[float] = Field(None, ge=0.0, le=1.0)
    weight_gateway_error: Optional[float] = Field(None, ge=0.0, le=1.0)
    weight_chargeback: Optional[float] = Field(None, ge=0.0, le=1.0)
    fraud_cutoff: Optional[float] = Field(None, ge=0.0, le=1.0)

class GlobalRiskConfigUpdate(BaseModel):
    vendor: Optional[VendorRiskParamsUpdate] = None
    internal: Optional[InternalRiskParamsUpdate] = None
    aml: Optional[AmlRiskParamsUpdate] = None
    payment: Optional[PaymentRiskParamsUpdate] = None

# --- Telemetry/Logs & Overview Response Schemas ---

class TelemetryLogResponse(BaseModel):
    timestamp: str
    severity: str
    message: str
    domain: str

class DomainOverviewMetrics(BaseModel):
    average_score: float
    total_count: int
    low_risk_count: int
    medium_risk_count: int
    high_risk_count: int

class DashboardOverviewResponse(BaseModel):
    vendor: DomainOverviewMetrics
    internal: DomainOverviewMetrics
    aml: DomainOverviewMetrics
    payment: DomainOverviewMetrics
    system_wide_average: float
    high_risk_alerts_count: int
