import React, { useState, useEffect } from "react";
import { Sliders, Plus, Trash2, ShieldAlert } from "lucide-react";
import { fetchDomainRisk, fetchConfig, updateConfig, fetchRules, createRule, deleteRule } from "../utils/api";

interface InternalRiskTabProps {
  onRefresh: () => void;
}

export default function InternalRiskTab({ onRefresh }: InternalRiskTabProps) {
  const [employees, setEmployees] = useState<any[]>([]);
  const [params, setParams] = useState<any>(null);
  const [rules, setRules] = useState<any[]>([]);
  
  // New Rule Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [newRule, setNewRule] = useState({
    id: "",
    name: "",
    description: "",
    rule_type: "count_multiplier",
    field: "login_anomalies_count",
    weight: 10.0
  });
  
  const [formError, setFormError] = useState("");

  const loadData = async () => {
    try {
      const eData = await fetchDomainRisk("internal");
      setEmployees(eData);
      
      const configData = await fetchConfig();
      setParams(configData.internal);
      
      const rData = await fetchRules("internal");
      setRules(rData);
    } catch (err) {
      console.error("Failed to load internal corporate risk data:", err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSliderChange = async (key: string, value: number) => {
    try {
      const updatedParams = { ...params, [key]: value };
      setParams(updatedParams);
      
      await updateConfig({ internal: { [key]: value } });
      
      // Reload calculations
      const eData = await fetchDomainRisk("internal");
      setEmployees(eData);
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
      domain: "internal",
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
        rule_type: "count_multiplier",
        field: "login_anomalies_count",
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
    if (tier === "HIGH") return "badge-high";
    if (tier === "MEDIUM") return "badge-medium";
    return "badge-low";
  };

  if (!params) return <div style={{ color: "var(--text-low)" }}>Loading parameters...</div>;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }} className="animate-slide-up">
      
      {/* Parameter Sliders Panel */}
      <div className="glass-panel" style={{ padding: 20 }}>
        <h4 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
          <Sliders size={16} style={{ color: "var(--color-primary)" }} /> Internal Formula Dynamic Weights
        </h4>
        
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 20 }}>
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem" }}>
              <span>Login Anomalies Weight</span>
              <span style={{ color: "var(--color-primary)", fontWeight: 600 }}>{params.weight_login.toFixed(2)}</span>
            </div>
            <input
              type="range" min="0" max="1" step="0.05"
              value={params.weight_login}
              onChange={(e) => handleSliderChange("weight_login", parseFloat(e.target.value))}
              className="slider-input"
            />
          </div>
          
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem" }}>
              <span>Database Access Violations Weight</span>
              <span style={{ color: "var(--color-primary)", fontWeight: 600 }}>{params.weight_access.toFixed(2)}</span>
            </div>
            <input
              type="range" min="0" max="1" step="0.05"
              value={params.weight_access}
              onChange={(e) => handleSliderChange("weight_access", parseFloat(e.target.value))}
              className="slider-input"
            />
          </div>
          
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem" }}>
              <span>Exfiltration Triggers Weight</span>
              <span style={{ color: "var(--color-primary)", fontWeight: 600 }}>{params.weight_exfil.toFixed(2)}</span>
            </div>
            <input
              type="range" min="0" max="1" step="0.05"
              value={params.weight_exfil}
              onChange={(e) => handleSliderChange("weight_exfil", parseFloat(e.target.value))}
              className="slider-input"
            />
          </div>

          <div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem" }}>
              <span>Operational Errors Weight</span>
              <span style={{ color: "var(--color-primary)", fontWeight: 600 }}>{params.weight_errors.toFixed(2)}</span>
            </div>
            <input
              type="range" min="0" max="1" step="0.05"
              value={params.weight_errors}
              onChange={(e) => handleSliderChange("weight_errors", parseFloat(e.target.value))}
              className="slider-input"
            />
          </div>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="glass-panel" style={{ padding: 20 }}>
        <h3 style={{ fontSize: "1.05rem", marginBottom: 16 }}>Internal Corporate Staff Ledger</h3>
        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Employee ID</th>
                <th>Name</th>
                <th>Login Anomalies</th>
                <th>Access Violations</th>
                <th>Exfil Triggers</th>
                <th>Relative Sales (Same Address)</th>
                <th>Sys Error Rate</th>
                <th>Risk Index</th>
                <th>Risk Tier</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((emp) => (
                <tr key={emp.id}>
                  <td style={{ fontWeight: 600 }}>{emp.id}</td>
                  <td>{emp.name}</td>
                  <td>{emp.login_anomalies_count}</td>
                  <td>
                    {emp.access_violations_count > 3 ? (
                      <span style={{ color: "var(--risk-high)", display: "inline-flex", alignItems: "center", gap: 4 }}><ShieldAlert size={14} /> {emp.access_violations_count} breaches</span>
                    ) : (
                      <span>{emp.access_violations_count}</span>
                    )}
                  </td>
                  <td>{emp.exfiltration_triggers_count}</td>
                  <td>
                    {emp.relative_sales_same_address_count > 0 ? (
                      <span style={{ color: "var(--risk-medium)", fontWeight: 600 }}>{emp.relative_sales_same_address_count} sales</span>
                    ) : (
                      <span style={{ color: "var(--text-low)" }}>0</span>
                    )}
                  </td>
                  <td>{(emp.operational_errors_rate * 100).toFixed(1)}%</td>
                  <td style={{ fontWeight: 700, color: emp.risk_score >= 70 ? "var(--risk-high)" : emp.risk_score >= 35 ? "var(--risk-medium)" : "var(--risk-low)" }}>{emp.risk_score.toFixed(1)}</td>
                  <td>
                    <span className={`badge ${getTierClass(emp.risk_tier)}`}>{emp.risk_tier}</span>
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
          <h3 style={{ fontSize: "1.05rem" }}>Active Custom Internal Rules</h3>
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
            <h4 style={{ fontSize: "0.9rem", color: "var(--color-primary)" }}>Dynamically Inject Custom Internal Risk Criteria</h4>
            
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
              <div>
                <label style={{ display: "block", fontSize: "0.75rem", color: "var(--text-med)", marginBottom: 4 }}>Rule ID (Unique)</label>
                <input
                  type="text" placeholder="e.g., restricted_hour_violation"
                  value={newRule.id} onChange={(e) => setNewRule({ ...newRule, id: e.target.value })}
                  style={{ width: "100%", padding: 8, background: "rgba(0,0,0,0.3)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 6, color: "#fff" }}
                />
              </div>
              
              <div>
                <label style={{ display: "block", fontSize: "0.75rem", color: "var(--text-med)", marginBottom: 4 }}>Rule Name</label>
                <input
                  type="text" placeholder="e.g., Restricted Time Zone Activity"
                  value={newRule.name} onChange={(e) => setNewRule({ ...newRule, name: e.target.value })}
                  style={{ width: "100%", padding: 8, background: "rgba(0,0,0,0.3)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 6, color: "#fff" }}
                />
              </div>
              
              <div>
                <label style={{ display: "block", fontSize: "0.75rem", color: "var(--text-med)", marginBottom: 4 }}>Rule Description</label>
                <input
                  type="text" placeholder="e.g., Penalty multiplier for offsite weekend exfiltrations"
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
                  <option value="count_multiplier">Count Numeric Multiplier</option>
                  <option value="boolean_penalty">Boolean Penalty Flag</option>
                </select>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "0.75rem", color: "var(--text-med)", marginBottom: 4 }}>Target Entity Field</label>
                <select
                  value={newRule.field} onChange={(e) => setNewRule({ ...newRule, field: e.target.value })}
                  style={{ width: "100%", padding: 8, background: "rgba(0,0,0,0.3)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 6, color: "#fff" }}
                >
                  <option value="login_anomalies_count">login_anomalies_count</option>
                  <option value="access_violations_count">access_violations_count</option>
                  <option value="exfiltration_triggers_count">exfiltration_triggers_count</option>
                  <option value="relative_sales_same_address_count">relative_sales_same_address_count</option>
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
