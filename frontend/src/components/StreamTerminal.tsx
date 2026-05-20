import React, { useState, useEffect } from "react";
import { Play, Square, Zap, Terminal } from "lucide-react";
import { triggerSimulationTick, fetchLogs } from "../utils/api";

interface StreamTerminalProps {
  onEventFired: () => void;
}

export default function StreamTerminal({ onEventFired }: StreamTerminalProps) {
  const [logs, setLogs] = useState<any[]>([]);
  const [isSimulating, setIsSimulating] = useState(false);

  const loadLogs = async () => {
    try {
      const data = await fetchLogs();
      setLogs(data);
    } catch (err) {
      console.error("Failed to load logs:", err);
    }
  };

  useEffect(() => {
    loadLogs();
  }, []);

  // Set up interval for simulation stream
  useEffect(() => {
    let intervalId: any;
    if (isSimulating) {
      intervalId = setInterval(async () => {
        try {
          await triggerSimulationTick();
          await loadLogs();
          onEventFired(); // Notify parent dashboard to update its overview score
        } catch (err) {
          console.error("Simulation tick failed:", err);
        }
      }, 3000); // Trigger every 3 seconds
    }
    
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isSimulating, onEventFired]);

  const handleManualTick = async () => {
    try {
      await triggerSimulationTick();
      await loadLogs();
      onEventFired();
    } catch (err) {
      console.error("Manual tick failed:", err);
    }
  };

  const getSeverityStyle = (severity: string) => {
    if (severity === "CRITICAL") return { color: "#ef4444", prefix: "[CRIT]" };
    if (severity === "WARNING") return { color: "#f59e0b", prefix: "[WARN]" };
    if (severity === "INFO") return { color: "#06b6d4", prefix: "[INFO]" };
    return { color: "#94a3b8", prefix: "[SYS]" };
  };

  return (
    <div className="glass-panel" style={{
      padding: 20,
      display: "flex",
      flexDirection: "column",
      height: 380,
      border: "1px solid rgba(6, 182, 212, 0.15)",
      boxShadow: "0 8px 30px rgba(6, 182, 212, 0.04)"
    }}>
      
      {/* Header Panel */}
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 14,
        flexWrap: "wrap",
        gap: 12
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Terminal size={18} className="animate-pulse" style={{ color: "var(--color-primary)" }} />
          <h3 style={{ fontSize: "1rem", fontWeight: 600, letterSpacing: "-0.01em" }}>
            Live System Telemetry Console
          </h3>
        </div>
        
        {/* Controls */}
        <div style={{ display: "flex", gap: 8 }}>
          <button
            onClick={() => setIsSimulating(!isSimulating)}
            className="btn-primary"
            style={{
              padding: "6px 12px",
              fontSize: "0.8rem",
              background: isSimulating ? "#991b1b" : "linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)",
              boxShadow: isSimulating ? "0 4px 15px rgba(153, 27, 27, 0.25)" : "0 4px 15px rgba(6, 182, 212, 0.25)"
            }}
          >
            {isSimulating ? (
              <>
                <Square size={12} fill="#fff" /> Stop Stream
              </>
            ) : (
              <>
                <Play size={12} fill="#fff" /> Enable Stream
              </>
            )}
          </button>
          
          <button
            onClick={handleManualTick}
            disabled={isSimulating}
            className="btn-secondary"
            style={{
              padding: "6px 12px",
              fontSize: "0.8rem",
              opacity: isSimulating ? 0.4 : 1,
              cursor: isSimulating ? "not-allowed" : "pointer"
            }}
          >
            <Zap size={12} fill="#fff" /> Manual Tick
          </button>
        </div>
      </div>

      {/* Monospace Output */}
      <div style={{
        flexGrow: 1,
        background: "rgba(0, 0, 0, 0.45)",
        border: "1px solid rgba(255,255,255,0.04)",
        borderRadius: 10,
        padding: 14,
        overflowY: "auto",
        fontFamily: "var(--font-mono)",
        fontSize: "0.78rem",
        display: "flex",
        flexDirection: "column",
        gap: 6,
        boxShadow: "inset 0 2px 10px rgba(0,0,0,0.8)"
      }}>
        {logs.length === 0 ? (
          <div style={{ color: "var(--text-low)", textAlign: "center", padding: "40px 0" }}>
            Connecting to active security telemetry streams...
          </div>
        ) : (
          logs.map((log, index) => {
            const { color: sColor, prefix } = getSeverityStyle(log.severity);
            const timeStr = new Date(log.timestamp).toLocaleTimeString();
            
            return (
              <div key={index} style={{
                borderLeft: `2.5px solid ${sColor}`,
                paddingLeft: 8,
                lineHeight: 1.4,
                animation: index === 0 ? "fadeIn 0.25s ease-out forwards" : "none"
              }}>
                <span style={{ color: "var(--text-low)", marginRight: 8 }}>
                  [{timeStr}]
                </span>
                <span style={{ color: sColor, fontWeight: 600, marginRight: 8 }}>
                  {prefix}
                </span>
                <span style={{ color: "#e2e8f0" }}>
                  {log.message}
                </span>
              </div>
            );
          })
        )}
      </div>
      
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.7rem", color: "var(--text-low)", marginTop: 8, paddingLeft: 4 }}>
        <span>Status: {isSimulating ? "Ticking Active (3s)" : "Terminal Ready"}</span>
        <span>Sub-systems online: 4/4</span>
      </div>

    </div>
  );
}
