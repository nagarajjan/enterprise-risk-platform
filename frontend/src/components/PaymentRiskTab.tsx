import React, { useState, useEffect } from "react";
import { Sliders, Plus, Trash2, ShieldAlert, CheckCircle, HelpCircle } from "lucide-react";
import { fetchDomainRisk, fetchConfig, updateConfig, fetchRules, createRule, deleteRule } from "../utils/api";

interface PaymentRiskTabProps {
  onRefresh: () => void;
}

export default function PaymentRiskTab({ onRefresh }: PaymentRiskTabProps) {
  const [payments, setPayments] = useState<any[]>([]);
  const [params, setParams] = useState<any>(null);
  const [rules, setRules] = useState<any[]>([]);
  
  // New Rule Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [newRule, setNewRule] = useState({
    id: "",
    name: "",
    description: "",
    rule_type: "numeric_scale",
    field: "fraud_probability",
    weight: 10.0
  });
  
  const [formError, setFormError] = useState("");

  const loadData = async () => {
    try {
      const pData = await fetchDomainRisk("payment");
      setPayments(pData);
      
      const configData = await fetchConfig();
      setParams(configData.payment);
      
      const rData = await fetchRules("payment");
      setRules(rData);
    } catch (err) {
      console.error("Failed to load payment risk data:", err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSliderChange = async (key: string, value: number) => {
    try {
      const updatedParams = { ...params, [key]: value };
      setParams(updatedParams);
      
      await updateConfig({ payment: { [key]: value } });
      
      // Reload calculations
      const pData = await fetchDomainRisk("payment");
      setPayments(pData);
      onRefresh();
    } catch (err) {
      console.error("Failed to update config slider:", err);
    }
  };

  const handleAddRule = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    
    if (!newRule.id || !newRule.name || !newRule.description || !newRule.field) {
      setFormError("All text fields are required.");
      return;
    }

    const payload = {
      id: newRule.id,
      domain: "payment",
      name: newRule.name,
      description: newRule.description,
      rule_type: newRule.rule_type,
      field: newRule.field,
      weight: parseFloat(newRule.weight as any),
      parameters: {}
    };

    try {
      await createRule(payload);
      setShowAddForm(false);
      setNewRule({
        id: "",
        name: "",
        description: "",
        rule_type: "numeric_scale",
        field: "fraud_probability",
        weight: 10.0
      });
      loadData();
      onRefresh();
    } catch (err: any) {
      setFormError(err.message || "Failed to inject dynamic rule.");
    }
  };

  const handleDeleteRule = async (ruleId: string) => {
    if (!confirm(`Are you sure you want to delete risk rule '${ruleId}'?`)) return;
    try {
      await deleteRule(ruleId);
      loadData();
      onRefresh();
    } catch (err) {
      console.error("Failed to delete rule:", err);
    }
  };

  const getTierClass = (tier: string) => {
    if (tier === "BLOCKED") return "badge-blocked";
    if (tier === "HIGH") return "badge-high";
    if (tier === "MEDIUM") return "badge-medium";
    return "badge-low";
  };

  if (!params) return <div style={{ color: "var(--text-low)" }}>Loading parameters...</div>;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }} className="animate-slide-up">
      
      {/* Parameter Sliders Panel */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 24 }}>
        
        {/* Sliders Console */}
        <div className="glass-panel" style={{ padding: 20 }}>
          <h4 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
            <Sliders size={16} style={{ color: "var(--color-primary)" }} /> Formula Dynamic Weights
          </h4>
          
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem" }}>
                <span>Transaction Amount Risk Weight</span>
                <span style={{ color: "var(--color-primary)", fontWeight: 600 }}>{params.weight_amount.toFixed(2)}</span>
              </div>
              <input
                type="range" min="0" max="1" step="0.05"
                value={params.weight_amount}
                onChange={(e) => handleSliderChange("weight_amount", parseFloat(e.target.value))}
                className="slider-input"
              />
            </div>
            
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem" }}>
                <span>ML Fraud Probability Weight</span>
                <span style={{ color: "var(--color-primary)", fontWeight: 600 }}>{params.weight_fraud.toFixed(2)}</span>
              </div>
              <input
                type="range" min="0" max="1" step="0.05"
                value={params.weight_fraud}
                onChange={(e) => handleSliderChange("weight_fraud", parseFloat(e.target.value))}
                className="slider-input"
              />
            </div>
            
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem" }}>
                <span>Gateway API Error Weight</span>
                <span style={{ color: "var(--color-primary)", fontWeight: 600 }}>{params.weight_gateway_error.toFixed(2)}</span>
              </div>
              <input
                type="range" min="0" max="1" step="0.05"
                value={params.weight_gateway_error}
                onChange={(e) => handleSliderChange("weight_gateway_error", parseFloat(e.target.value))}
                className="slider-input"
              />
            </div>
          </div>
        </div>

        {/* Blocking Parameters Console */}
        <div className="glass-panel" style={{ padding: 20 }}>
          <h4 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
            <Sliders size={16} style={{ color: "var(--color-primary)" }} /> Guardrails & Cutoff Control
          </h4>
          
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem" }}>
                <span>Chargeback Risk Weight</span>
                <span style={{ color: "var(--color-primary)", fontWeight: 600 }}>{params.weight_chargeback.toFixed(2)}</span>
              </div>
              <input
                type="range" min="0" max="1" step="0.05"
                value={params.weight_chargeback}
                onChange={(e) => handleSliderChange("weight_chargeback", parseFloat(e.target.value))}
                className="slider-input"
              />
            </div>

            <div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem" }}>
                <span>Payment Fraud Cutoff</span>
                <span style={{ color: "var(--risk-high)", fontWeight: 600 }}>{Math.round(params.fraud_cutoff * 100)}%</span>
              </div>
              <input
                type="range" min="0.1" max="0.95" step="0.05"
                value={params.fraud_cutoff}
                onChange={(e) => handleSliderChange("fraud_cutoff", parseFloat(e.target.value))}
                className="slider-input"
              />
              <p style={{ fontSize: "0.7rem", color: "var(--text-low)", marginTop: 4 }}>
                Transactions exceeding this ML fraud probability are blocked instantly.
              </p>
            </div>
          </div>
        </div>

      </div>

      {/* Ledger Table */}
      <div className="glass-panel" style={{ padding: 20 }}>
        <h3 style={{ fontSize: "1.05rem", marginBottom: 16 }}>Gateway Payments Checkout Ledger</h3>
        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Payment ID</th>
                <th>Customer Name</th>
                <th>Purchase Volume</th>
                <th>ML Fraud Prob.</th>
                <th>Gateway Error Rate</th>
                <th>Chargeback Rate</th>
                <th>Risk Index</th>
                <th>Action Status</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((pm) => (
                <tr key={pm.id}>
                  <td style={{ fontWeight: 600 }}>{pm.id}</td>
                  <td>{pm.customer_name}</td>
                  <td>${pm.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                  <td style={{ fontWeight: 600, color: pm.fraud_probability > params.fraud_cutoff ? "var(--risk-high)" : "var(--text-high)" }}>
                    {(pm.fraud_probability * 100).toFixed(0)}%
                  </td>
                  <td>{(pm.gateway_error_frequency * 100).toFixed(1)}%</td>
                  <td>{(pm.chargeback_history_rate * 100).toFixed(1)}%</td>
                  <td style={{ fontWeight: 700, color: pm.risk_score >= 70 ? "var(--risk-high)" : pm.risk_score >= 35 ? "var(--risk-medium)" : "var(--risk-low)" }}>{pm.risk_score.toFixed(1)}</td>
                  <td>
                    <span className={`badge ${getTierClass(pm.risk_tier)}`}>{pm.risk_tier}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Dynamic Rule Injector Section */}
      <div className="glass-panel" style={{ padding: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h3 style={{ fontSize: "1.05rem" }}>Active Custom Payment Rules</h3>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="btn-primary"
            style={{ padding: "6px 12px", fontSize: "0.8rem" }}
          >
            <Plus size={14} /> Inject New Rule
          </button>
        </div>

        {/* Create Form */}
        {showAddForm && (
          <form onSubmit={handleAddRule} style={{
            background: "rgba(0,0,0,0.2)",
            border: "1px solid rgba(255,255,255,0.06)",
            borderRadius: 12,
            padding: 16,
            marginBottom: 20,
            display: "flex",
            flexDirection: "column",
            gap: 12
          }} className="animate-fade-in">
            <h4 style={{ fontSize: "0.9rem", color: "var(--color-primary)" }}>Dynamically Inject Custom Payment Risk Criteria</h4>
            
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
              <div>
                <label style={{ display: "block", fontSize: "0.75rem", color: "var(--text-med)", marginBottom: 4 }}>Rule ID (Unique)</label>
                <input
                  type="text" placeholder="e.g., location_mismatch"
                  value={newRule.id} onChange={(e) => setNewRule({ ...newRule, id: e.target.value })}
                  style={{ width: "100%", padding: 8, background: "rgba(0,0,0,0.3)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 6, color: "#fff" }}
                />
              </div>
              
              <div>
                <label style={{ display: "block", fontSize: "0.75rem", color: "var(--text-med)", marginBottom: 4 }}>Rule Name</label>
                <input
                  type="text" placeholder="e.g., Shipping Billing Address Mismatch"
                  value={newRule.name} onChange={(e) => setNewRule({ ...newRule, name: e.target.value })}
                  style={{ width: "100%", padding: 8, background: "rgba(0,0,0,0.3)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 6, color: "#fff" }}
                />
              </div>
              
              <div>
                <label style={{ display: "block", fontSize: "0.75rem", color: "var(--text-med)", marginBottom: 4 }}>Rule Description</label>
                <input
                  type="text" placeholder="e.g., Escalates fraud score when shipping and billing coordinates differ"
                  value={newRule.description} onChange={(e) => setNewRule({ ...newRule, description: e.target.value })}
                  style={{ width: "100%", padding: 8, background: "rgba(0,0,0,0.3)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 6, color: "#fff" }}
                />
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
              <div>
                <label style={{ display: "block", fontSize: "0.75rem", color: "var(--text-med)", marginBottom: 4 }}>Logic Family</label>
                <select
                  value={newRule.rule_type} onChange={(e) => setNewRule({ ...newRule, rule_type: e.target.value })}
                  style={{ width: "100%", padding: 8, background: "rgba(0,0,0,0.3)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 6, color: "#fff" }}
                >
                  <option value="numeric_scale">Numeric Scaling Factor</option>
                  <option value="boolean_penalty">Boolean Penalty Flag</option>
                </select>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "0.75rem", color: "var(--text-med)", marginBottom: 4 }}>Target Entity Field</label>
                <select
                  value={newRule.field} onChange={(e) => setNewRule({ ...newRule, field: e.target.value })}
                  style={{ width: "100%", padding: 8, background: "rgba(0,0,0,0.3)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 6, color: "#fff" }}
                >
                  <option value="fraud_probability">fraud_probability</option>
                  <option value="gateway_error_frequency">gateway_error_frequency</option>
                  <option value="chargeback_history_rate">chargeback_history_rate</option>
                </select>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "0.75rem", color: "var(--text-med)", marginBottom: 4 }}>Risk Score Penalty / Weight</label>
                <input
                  type="number" step="0.5"
                  value={newRule.weight} onChange={(e) => setNewRule({ ...newRule, weight: parseFloat(e.target.value) || 0 })}
                  style={{ width: "100%", padding: 8, background: "rgba(0,0,0,0.3)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 6, color: "#fff" }}
                />
              </div>
            </div>

            {formError && <p style={{ color: "var(--risk-high)", fontSize: "0.75rem" }}>{formError}</p>}
            
            <div style={{ display: "flex", gap: 8, alignSelf: "flex-end", marginTop: 8 }}>
              <button
                type="button" onClick={() => setShowAddForm(false)}
                className="btn-secondary" style={{ padding: "6px 12px", fontSize: "0.8rem" }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-primary" style={{ padding: "6px 12px", fontSize: "0.8rem" }}
              >
                Inject Rule
              </button>
            </div>
          </form>
        )}

        {/* Active Rules Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: 16 }}>
          {rules.map((rule) => (
            <div key={rule.id} style={{
              background: "rgba(255,255,255,0.01)",
              border: "1px solid rgba(255,255,255,0.05)",
              borderRadius: 10,
              padding: 14,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 12
            }}>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 4 }}>
                  <span style={{ fontSize: "0.85rem", fontWeight: 700, color: "#f8fafc" }}>{rule.name}</span>
                  <span style={{ fontSize: "0.7rem", color: "var(--color-primary)", fontWeight: 600, background: "rgba(6, 182, 212, 0.08)", padding: "2px 6px", borderRadius: 4 }}>
                    +{rule.weight} pts
                  </span>
                </div>
                <p style={{ fontSize: "0.75rem", color: "var(--text-med)", marginBottom: 8 }}>{rule.description}</p>
                <span style={{ fontSize: "0.7rem", fontFamily: "var(--font-mono)", color: "var(--text-low)" }}>
                  Target: {rule.field} ({rule.rule_type})
                </span>
              </div>
              
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <button
                  onClick={() => handleDeleteRule(rule.id)}
                  style={{
                    background: "transparent",
                    border: "none",
                    color: "rgba(239, 68, 68, 0.6)",
                    cursor: "pointer",
                    transition: "color 0.2s"
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.color = "var(--risk-high)"}
                  onMouseLeave={(e) => e.currentTarget.style.color = "rgba(239, 68, 68, 0.6)"}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
