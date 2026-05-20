import React from "react";
import { ShieldAlert, FileText, Download, TrendingUp } from "lucide-react";
import MetricGauge from "./MetricGauge";

interface DashboardOverviewProps {
  overviewData: any;
}

export default function DashboardOverview({ overviewData }: DashboardOverviewProps) {
  if (!overviewData) {
    return (
      <div style={{ textAlign: "center", padding: "60px 0", color: "var(--text-low)" }}>
        Compiling active corporate portfolio indices...
      </div>
    );
  }

  const {
    vendor,
    internal,
    aml,
    payment,
    system_wide_average,
    high_risk_alerts_count
  } = overviewData;

  const downloadCSV = () => {
    window.open("http://localhost:8000/api/reports/download/csv", "_blank");
  };

  const downloadPDF = () => {
    window.open("http://localhost:8000/api/reports/download/pdf", "_blank");
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }} className="animate-slide-up">
      
      {/* 4 Dials Panel */}
      <div className="glass-panel" style={{ padding: 24 }}>
        <h3 style={{ fontSize: "1.1rem", marginBottom: 20, display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: "var(--color-primary)" }}></span>
          Sub-Domain Core Calculators
        </h3>
        
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
          gap: 24,
          justifyItems: "center"
        }}>
          <MetricGauge score={vendor?.average_score || 0} label="Vendor Risk Index" />
          <MetricGauge score={internal?.average_score || 0} label="Internal Corporate Risk" />
          <MetricGauge score={aml?.average_score || 0} label="AML Velocity Index" />
          <MetricGauge score={payment?.average_score || 0} label="Payment Gateway Index" />
        </div>
      </div>

      {/* Overview Cards & Downloads */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 24 }}>
        
        {/* System Summary Card */}
        <div className="glass-panel" style={{ padding: 20, display: "flex", gap: 16, alignItems: "center" }}>
          <div style={{
            background: "rgba(6, 182, 212, 0.1)",
            border: "1px solid rgba(6, 182, 212, 0.2)",
            borderRadius: 12,
            width: 50,
            height: 50,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "var(--color-primary)"
          }}>
            <TrendingUp size={22} />
          </div>
          <div>
            <span style={{ fontSize: "0.8rem", color: "var(--text-med)", display: "block" }}>
              Aggregate Corporate Risk Index
            </span>
            <span style={{ fontSize: "1.6rem", fontWeight: 700, color: "#fff", display: "inline-flex", alignItems: "baseline", gap: 6 }}>
              {system_wide_average?.toFixed(1) || "0.0"}
              <span style={{ fontSize: "0.75rem", color: "var(--text-low)" }}>/ 100 max</span>
            </span>
          </div>
        </div>

        {/* High Threat Alerts Card */}
        <div className="glass-panel" style={{ padding: 20, display: "flex", gap: 16, alignItems: "center" }}>
          <div style={{
            background: high_risk_alerts_count > 0 ? "rgba(239, 68, 68, 0.1)" : "rgba(16, 185, 129, 0.1)",
            border: high_risk_alerts_count > 0 ? "1px solid rgba(239, 68, 68, 0.2)" : "1px solid rgba(16, 185, 129, 0.2)",
            borderRadius: 12,
            width: 50,
            height: 50,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: high_risk_alerts_count > 0 ? "var(--risk-high)" : "var(--risk-low)"
          }}>
            <ShieldAlert size={22} className={high_risk_alerts_count > 0 ? "animate-pulse" : ""} />
          </div>
          <div>
            <span style={{ fontSize: "0.8rem", color: "var(--text-med)", display: "block" }}>
              Active Priorities (Score &gt; 70)
            </span>
            <span style={{ fontSize: "1.6rem", fontWeight: 700, color: "#fff" }}>
              {high_risk_alerts_count || 0}
              <span style={{ fontSize: "0.8rem", fontWeight: 600, marginLeft: 8, color: high_risk_alerts_count > 0 ? "var(--risk-high)" : "var(--risk-low)" }}>
                {high_risk_alerts_count > 0 ? "Action Required" : "Stable Portfolio"}
              </span>
            </span>
          </div>
        </div>

        {/* Reports Download Panel */}
        <div className="glass-panel" style={{ padding: 20, gridColumn: "span 1" }}>
          <h4 style={{ fontSize: "0.9rem", fontWeight: 600, marginBottom: 12, display: "flex", alignItems: "center", gap: 6 }}>
            <FileText size={14} style={{ color: "var(--color-primary)" }} /> Download Portfolio Ledgers
          </h4>
          
          <div style={{ display: "flex", gap: 12 }}>
            <button
              onClick={downloadCSV}
              className="btn-secondary"
              style={{ flexGrow: 1, padding: "8px 12px", fontSize: "0.8rem", display: "inline-flex", justifyContent: "center" }}
            >
              <Download size={12} /> CSV Summary
            </button>
            
            <button
              onClick={downloadPDF}
              className="btn-primary"
              style={{ flexGrow: 1, padding: "8px 12px", fontSize: "0.8rem", display: "inline-flex", justifyContent: "center" }}
            >
              <Download size={12} /> Executive PDF
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
