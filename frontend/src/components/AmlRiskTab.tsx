import React, { useState, useEffect } from "react";
import { Sliders, Plus, Trash2, ShieldAlert, DollarSign } from "lucide-react";
import { fetchDomainRisk, fetchConfig, updateConfig, fetchRules, createRule, deleteRule } from "../utils/api";

interface AmlRiskTabProps {
  onRefresh: () => void;
}

export default function AmlRiskTab({ onRefresh }: AmlRiskTabProps) {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [params, setParams] = useState<any>(null);
  const [rules, setRules] = useState<any[]>([]);
  
  // New Rule Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [newRule, setNewRule] = useState({
    id: "",
    name: "",
    description: "",
    rule_type: "boolean_penalty",
    field: "pep_status",
    weight: 15.0,
    trigger_on_value: true
  });
  
  const [formError, setFormError] = useState("");

  const loadData = async () => {
    try {
      const tData = await fetchDomainRisk("aml");
      setTransactions(tData);
      
      const configData = await fetchConfig();
      setParams(configData.aml);
      
      const rData = await fetchRules("aml");
      setRules(rData);
    } catch (err) {
      console.error("Failed to load AML risk data:", err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSliderChange = async (key: string, value: number) => {
    try {
      const updatedParams = { ...params, [key]: value };
      setParams(updatedParams);
      
      await updateConfig({ aml: { [key]: value } });
      
      // Reload calculations
      const tData = await fetchDomainRisk("aml");
      setTransactions(tData);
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
      domain: "aml",
      name: newRule.name,
      description: newRule.description,
      rule_type: newRule.rule_type,
      field: newRule.field,
      weight: parseFloat(newRule.weight as any),
      parameters: {
        trigger_on_value: newRule.rule_type === "boolean_penalty" ? newRule.trigger_on_value : undefined
      }
    };

    try {
      await createRule(payload);
      setShowAddForm(false);
      setNewRule({
        id: "",
        name: "",
        description: "",
        rule_type: "boolean_penalty",
        field: "pep_status",
        weight: 15.0,
        trigger_on_value: true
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
    if (tier === "HIGH") return "badge-high";
    if (tier === "MEDIUM") return "badge-medium";
    return "badge-low";
  };

  if (!params) return <div style={{ color: "var(--text-low)" }}>Loading parameters...</div>;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }} className="animate-slide-up">
      
      {/* Parameter Control Deck */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 24 }}>
        
        {/* Sliders Console */}
        <div className="glass-panel" style={{ padding: 20 }}>
          <h4 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
            <Sliders size={16} style={{ color: "var(--color-primary)" }} /> Formula Dynamic Weights
          </h4>
          
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem" }}>
                <span>Transaction Velocity Weight</span>
                <span style={{ color: "var(--color-primary)", fontWeight: 600 }}>{params.weight_velocity.toFixed(2)}</span>
              </div>
              <input
                type="range" min="0" max="1" step="0.05"
                value={params.weight_velocity}
                onChange={(e) => handleSliderChange("weight_velocity", parseFloat(e.target.value))}
                className="slider-input"
              />
            </div>
            
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem" }}>
                <span>Round-Trip Activity Weight</span>
                <span style={{ color: "var(--color-primary)", fontWeight: 600 }}>{params.weight_roundtrip.toFixed(2)}</span>
              </div>
              <input
                type="range" min="0" max="1" step="0.05"
                value={params.weight_roundtrip}
                onChange={(e) => handleSliderChange("weight_roundtrip", parseFloat(e.target.value))}
                className="slider-input"
              />
            </div>
          </div>
        </div>

        {/* Penalties Console */}
        <div className="glass-panel" style={{ padding: 20 }}>
          <h4 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
            <Sliders size={16} style={{ color: "var(--color-primary)" }} /> Regulatory Penalty Modifiers
          </h4>
          
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem" }}>
                <span>PEP Status Premium</span>
                <span style={{ color: "var(--risk-high)", fontWeight: 600 }}>+{params.penalty_pep} pts</span>
              </div>
              <input
                type="range" min="0" max="40" step="1"
                value={params.penalty_pep}
                onChange={(e) => handleSliderChange("penalty_pep", parseInt(e.target.value))}
                className="slider-input"
              />
            </div>
            
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem" }}>
                <span>High-Risk Jurisdiction Penalty</span>
                <span style={{ color: "var(--risk-high)", fontWeight: 600 }}>+{params.penalty_jurisdiction} pts</span>
              </div>
              <input
                type="range" min="0" max="40" step="1"
                value={params.penalty_jurisdiction}
                onChange={(e) => handleSliderChange("penalty_jurisdiction", parseInt(e.target.value))}
                className="slider-input"
              />
            </div>

            <div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem" }}>
                <span>AML Wire Velocity Ceiling</span>
                <span style={{ color: "var(--color-primary)", fontWeight: 600 }}>${params.velocity_ceiling.toLocaleString()}</span>
              </div>
              <input
                type="range" min="5000" max="50000" step="1000"
                value={params.velocity_ceiling}
                onChange={(e) => handleSliderChange("velocity_ceiling", parseInt(e.target.value))}
                className="slider-input"
              />
            </div>
          </div>
        </div>

      </div>

      {/* Ledger Table */}
      <div className="glass-panel" style={{ padding: 20 }}>
        <h3 style={{ fontSize: "1.05rem", marginBottom: 16 }}>Capital Transfer & Transaction Ledger</h3>
        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Account ID</th>
                <th>Entity Name</th>
                <th>Velocity Breach Rate</th>
                <th>Round Trips</th>
                <th>PEP Status</th>
                <th>High Risk Jurisd.</th>
                <th>Capital Transfer Volume</th>
                <th>Risk Index</th>
                <th>Risk Tier</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx) => (
                <tr key={tx.id}>
                  <td style={{ fontWeight: 600 }}>{tx.id}</td>
                  <td>{tx.entity_name}</td>
                  <td>{(tx.velocity_threshold_breach_rate * 100).toFixed(1)}%</td>
                  <td>{tx.round_trip_count}</td>
                  <td>
                    {tx.pep_status ? (
                      <span style={{ color: "var(--risk-high)", display: "inline-flex", alignItems: "center", gap: 4 }}><ShieldAlert size={14} /> PEP Flagged</span>
                    ) : (
                      <span style={{ color: "var(--text-low)" }}>Standard</span>
                    )}
                  </td>
                  <td>
                    {tx.high_risk_jurisdiction_flag ? (
                      <span style={{ color: "var(--risk-medium)" }}>Flagged Location</span>
                    ) : (
                      <span style={{ color: "var(--text-low)" }}>Domestic/Safe</span>
                    )}
                  </td>
                  <td style={{ fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 4 }}>
                    <DollarSign size={14} style={{ color: "var(--text-med)" }} />
                    {tx.amount > params.velocity_ceiling ? (
                      <span style={{ color: "var(--risk-high)", fontWeight: 700 }}>{tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                    ) : (
                      <span>{tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                    )}
                  </td>
                  <td style={{ fontWeight: 700, color: tx.risk_score >= 70 ? "var(--risk-high)" : tx.risk_score >= 35 ? "var(--risk-medium)" : "var(--risk-low)" }}>{tx.risk_score.toFixed(1)}</td>
                  <td>
                    <span className={`badge ${getTierClass(tx.risk_tier)}`}>{tx.risk_tier}</span>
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
          <h3 style={{ fontSize: "1.05rem" }}>Active Custom AML Rules</h3>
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
            <h4 style={{ fontSize: "0.9rem", color: "var(--color-primary)" }}>Dynamically Inject Custom AML Risk Criteria</h4>
            
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
              <div>
                <label style={{ display: "block", fontSize: "0.75rem", color: "var(--text-med)", marginBottom: 4 }}>Rule ID (Unique)</label>
                <input
                  type="text" placeholder="e.g., sanction_list_match"
                  value={newRule.id} onChange={(e) => setNewRule({ ...newRule, id: e.target.value })}
                  style={{ width: "100%", padding: 8, background: "rgba(0,0,0,0.3)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 6, color: "#fff" }}
                />
              </div>
              
              <div>
                <label style={{ display: "block", fontSize: "0.75rem", color: "var(--text-med)", marginBottom: 4 }}>Rule Name</label>
                <input
                  type="text" placeholder="e.g., Sanction Registry Name Match"
                  value={newRule.name} onChange={(e) => setNewRule({ ...newRule, name: e.target.value })}
                  style={{ width: "100%", padding: 8, background: "rgba(0,0,0,0.3)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 6, color: "#fff" }}
                />
              </div>
              
              <div>
                <label style={{ display: "block", fontSize: "0.75rem", color: "var(--text-med)", marginBottom: 4 }}>Rule Description</label>
                <input
                  type="text" placeholder="e.g., Deducts trust index when registry partial fits are found"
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
                  <option value="boolean_penalty">Boolean Penalty Flag</option>
                  <option value="count_multiplier">Count Numeric Multiplier</option>
                </select>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "0.75rem", color: "var(--text-med)", marginBottom: 4 }}>Target Entity Field</label>
                <select
                  value={newRule.field} onChange={(e) => setNewRule({ ...newRule, field: e.target.value })}
                  style={{ width: "100%", padding: 8, background: "rgba(0,0,0,0.3)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 6, color: "#fff" }}
                >
                  <option value="pep_status">pep_status</option>
                  <option value="high_risk_jurisdiction_flag">high_risk_jurisdiction_flag</option>
                  <option value="round_trip_count">round_trip_count</option>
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

            {newRule.rule_type === "boolean_penalty" && (
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <input
                  type="checkbox" id="triggerAml"
                  checked={newRule.trigger_on_value}
                  onChange={(e) => setNewRule({ ...newRule, trigger_on_value: e.target.checked })}
                />
                <label htmlFor="triggerAml" style={{ fontSize: "0.75rem", color: "var(--text-med)" }}>
                  Trigger penalty when check state is TRUE (Violated)
                </label>
              </div>
            )}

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
