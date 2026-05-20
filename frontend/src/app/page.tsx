"use client";

import React, { useState, useEffect, useCallback } from "react";
import { 
  LayoutDashboard, 
  Building2, 
  Users, 
  Coins, 
  CreditCard, 
  Activity, 
  ShieldAlert, 
  RefreshCw,
  Info
} from "lucide-react";
import { fetchOverview, fetchDomainRisk } from "../utils/api";

// Sub components
import DashboardOverview from "../components/DashboardOverview";
import VendorRiskTab from "../components/VendorRiskTab";
import InternalRiskTab from "../components/InternalRiskTab";
import AmlRiskTab from "../components/AmlRiskTab";
import PaymentRiskTab from "../components/PaymentRiskTab";
import RiskMatrix from "../components/RiskMatrix";
import StreamTerminal from "../components/StreamTerminal";
import DataImporter from "../components/DataImporter";

export default function Home() {
  const [activeTab, setActiveTab] = useState<string>("overview");
  const [overviewData, setOverviewData] = useState<any>(null);
  const [matrixEntities, setMatrixEntities] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshTrigger, setRefreshTrigger] = useState<number>(0);

  // Load overview scores and aggregate counts
  const loadOverviewData = useCallback(async () => {
    try {
      const data = await fetchOverview();
      setOverviewData(data);
    } catch (err) {
      console.error("Failed to fetch risk overview metrics:", err);
    }
  }, []);

  // Fetch all domain items and map them to standard Heat Matrix entities
  const loadMatrixData = useCallback(async () => {
    try {
      const [vendors, employees, transactions, payments] = await Promise.all([
        fetchDomainRisk("vendor"),
        fetchDomainRisk("internal"),
        fetchDomainRisk("aml"),
        fetchDomainRisk("payment"),
      ]);

      const mappedVendors = vendors.map((v: any) => ({
        id: v.id,
        name: v.name,
        domain: "vendor",
        score: v.risk_score
      }));

      const mappedEmployees = employees.map((e: any) => ({
        id: e.id,
        name: e.name,
        domain: "internal",
        score: e.risk_score
      }));

      const mappedTransactions = transactions.map((t: any) => ({
        id: t.id,
        name: `Tx: ${t.sender_account.substring(0,8)}... -> ${t.receiver_account.substring(0,8)}...`,
        domain: "aml",
        score: t.risk_score
      }));

      const mappedPayments = payments.map((p: any) => ({
        id: p.id,
        name: `Pay: ${p.cardholder_name}`,
        domain: "payment",
        score: p.risk_score
      }));

      setMatrixEntities([
        ...mappedVendors,
        ...mappedEmployees,
        ...mappedTransactions,
        ...mappedPayments
      ]);
    } catch (err) {
      console.error("Failed to compile risk heat matrix entities:", err);
    }
  }, []);

  // Full refresh sequence
  const refreshAll = useCallback(async () => {
    setLoading(true);
    await Promise.all([loadOverviewData(), loadMatrixData()]);
    setLoading(false);
  }, [loadOverviewData, loadMatrixData]);

  // Initial mount load
  useEffect(() => {
    refreshAll();
  }, [refreshAll, refreshTrigger]);

  // Handler for ticks in the simulated telemetry console
  const handleTelemetryTick = useCallback(() => {
    loadOverviewData();
    loadMatrixData();
  }, [loadOverviewData, loadMatrixData]);

  const handleTabRefresh = useCallback(() => {
    loadOverviewData();
    loadMatrixData();
  }, [loadOverviewData, loadMatrixData]);

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      
      {/* Top Banner Navigation Header */}
      <header style={{
        background: "rgba(13, 16, 23, 0.45)",
        backdropFilter: "blur(20px)",
        borderBottom: "1px solid rgba(255, 255, 255, 0.05)",
        padding: "16px 24px",
        position: "sticky",
        top: 0,
        zIndex: 50,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{
            background: "linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)",
            width: 38,
            height: 38,
            borderRadius: 10,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 0 15px rgba(6, 182, 212, 0.4)"
          }}>
            <ShieldAlert size={20} color="#fff" />
          </div>
          <div>
            <h1 style={{ fontSize: "1.2rem", fontWeight: 700, color: "#fff", lineHeight: 1.1 }}>
              Antigravity ERM
            </h1>
            <span style={{ fontSize: "0.72rem", color: "var(--color-primary)", fontWeight: 600, letterSpacing: "0.05em" }}>
              ENTERPRISE RISK ARCHITECTURE
            </span>
          </div>
        </div>

        {/* Global Controls & Status */}
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, background: "rgba(16, 185, 129, 0.08)", border: "1px solid rgba(16, 185, 129, 0.2)", borderRadius: 20, padding: "4px 12px" }}>
            <span style={{ display: "inline-block", width: 6, height: 6, borderRadius: "50%", background: "var(--risk-low)", animation: "pulse 2s infinite" }}></span>
            <span style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--risk-low)" }}>Live Calc Engine Active</span>
          </div>

          <button 
            onClick={refreshAll} 
            className="btn-secondary" 
            style={{ padding: "8px 12px", borderRadius: 8, display: "flex", gap: 6, fontSize: "0.8rem" }}
            title="Force Full Re-evaluation"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            Evaluate
          </button>
        </div>
      </header>

      {/* Main Core View Area */}
      <main style={{
        flexGrow: 1,
        width: "100%",
        maxWidth: 1400,
        margin: "0 auto",
        padding: "24px 24px 60px 24px",
        display: "flex",
        flexDirection: "column",
        gap: 24
      }}>
        
        {/* Navigation Selector Tabs */}
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: "1px solid rgba(255, 255, 255, 0.05)",
          paddingBottom: 8,
          flexWrap: "wrap",
          gap: 16
        }}>
          <div className="tabs-container">
            <button 
              onClick={() => setActiveTab("overview")} 
              className={`tab-btn ${activeTab === "overview" ? "active" : ""}`}
            >
              <LayoutDashboard size={16} /> Overview
            </button>
            <button 
              onClick={() => setActiveTab("vendor")} 
              className={`tab-btn ${activeTab === "vendor" ? "active" : ""}`}
            >
              <Building2 size={16} /> Vendor Risk
            </button>
            <button 
              onClick={() => setActiveTab("internal")} 
              className={`tab-btn ${activeTab === "internal" ? "active" : ""}`}
            >
              <Users size={16} /> Internal Risk
            </button>
            <button 
              onClick={() => setActiveTab("aml")} 
              className={`tab-btn ${activeTab === "aml" ? "active" : ""}`}
            >
              <Coins size={16} /> AML Activity
            </button>
            <button 
              onClick={() => setActiveTab("payment")} 
              className={`tab-btn ${activeTab === "payment" ? "active" : ""}`}
            >
              <CreditCard size={16} /> Payment Gateway
            </button>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--text-low)", fontSize: "0.8rem" }}>
            <Info size={14} />
            <span>Telemetry automatically updates active scores</span>
          </div>
        </div>

        {/* Dashboard Panels Layout */}
        <div style={{
          display: "grid",
          gridTemplateColumns: activeTab === "overview" ? "1fr 400px" : "1fr",
          gap: 24,
          alignItems: "start",
          width: "100%"
        }}>
          
          {/* Main Selected Panel */}
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            {activeTab === "overview" && (
              <>
                <DashboardOverview overviewData={overviewData} />
                <DataImporter onUploadSuccess={refreshAll} />
                <RiskMatrix entities={matrixEntities} />
              </>
            )}

            {activeTab === "vendor" && (
              <VendorRiskTab onRefresh={handleTabRefresh} />
            )}

            {activeTab === "internal" && (
              <InternalRiskTab onRefresh={handleTabRefresh} />
            )}

            {activeTab === "aml" && (
              <AmlRiskTab onRefresh={handleTabRefresh} />
            )}

            {activeTab === "payment" && (
              <PaymentRiskTab onRefresh={handleTabRefresh} />
            )}
          </div>

          {/* Right Sidebar Console (Only on Overview) */}
          {activeTab === "overview" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 24, position: "sticky", top: 88 }}>
              <StreamTerminal onEventFired={handleTelemetryTick} />
              
              {/* Extra Glass System Health Summary */}
              <div className="glass-panel" style={{ padding: 20 }}>
                <h4 style={{ fontSize: "0.9rem", marginBottom: 12, display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ display: "inline-block", width: 6, height: 6, borderRadius: "50%", background: "var(--risk-low)" }}></span>
                  Platform System Telemetry Metrics
                </h4>
                
                <div style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: "0.8rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid rgba(255,255,255,0.03)", paddingBottom: 6 }}>
                    <span style={{ color: "var(--text-med)" }}>Calculation Mode</span>
                    <span style={{ fontWeight: 600, color: "#fff" }}>On-The-Fly Realtime</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid rgba(255,255,255,0.03)", paddingBottom: 6 }}>
                    <span style={{ color: "var(--text-med)" }}>Active Custom Risk Rules</span>
                    <span style={{ fontWeight: 600, color: "var(--color-primary)" }}>
                      {overviewData ? "Dynamic CRUD Bound" : "Connecting..."}
                    </span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid rgba(255,255,255,0.03)", paddingBottom: 6 }}>
                    <span style={{ color: "var(--text-med)" }}>Total Monitored Ledger Assets</span>
                    <span style={{ fontWeight: 600, color: "#fff" }}>
                      {overviewData ? (
                        overviewData.vendor?.total_count + 
                        overviewData.internal?.total_count + 
                        overviewData.aml?.total_count + 
                        overviewData.payment?.total_count
                      ) : "50+ preloaded"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Global Bottom Console placement for Subtabs, so that continuous stream logs are always visible */}
        {activeTab !== "overview" && (
          <div style={{ marginTop: 12 }} className="animate-slide-up">
            <StreamTerminal onEventFired={handleTelemetryTick} />
          </div>
        )}

      </main>

      {/* Styled Animate Keyframes style tag */}
      <style jsx global>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(0.95); }
        }
        .animate-spin {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
