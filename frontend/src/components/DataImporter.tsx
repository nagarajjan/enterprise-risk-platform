"use client";

import React, { useState, useRef, DragEvent, ChangeEvent } from "react";
import { Upload, FileJson, CheckCircle2, AlertCircle, HelpCircle, Loader2, ArrowRight, Clipboard } from "lucide-react";
import { uploadJsonFile } from "../utils/api";

interface DataImporterProps {
  onUploadSuccess: () => void;
}

type SchemaTab = "config" | "rules" | "database";

export default function DataImporter({ onUploadSuccess }: DataImporterProps) {
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState<boolean>(false);
  const [status, setStatus] = useState<{
    type: "success" | "error" | null;
    message: string;
    details?: string[];
  }>({ type: null, message: "" });

  const [activeSchemaTab, setActiveSchemaTab] = useState<SchemaTab>("config");
  const [copied, setCopied] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Drag handlers
  const handleDrag = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.name.endsWith(".json")) {
        setSelectedFile(file);
        setStatus({ type: null, message: "" });
      } else {
        setStatus({
          type: "error",
          message: "Unsupported file format. Please upload a valid JSON (.json) file.",
        });
      }
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setStatus({ type: null, message: "" });
    }
  };

  const onButtonClick = () => {
    fileInputRef.current?.click();
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setUploading(true);
    setStatus({ type: null, message: "" });

    try {
      const response = await uploadJsonFile(selectedFile);
      setStatus({
        type: "success",
        message: response.message || "Data portfolio successfully imported!",
        details: response.details || [],
      });
      setSelectedFile(null);
      // Trigger instant dynamic recalculation in parent page
      onUploadSuccess();
    } catch (err: any) {
      console.error("Upload error:", err);
      setStatus({
        type: "error",
        message: err.message || "An unexpected error occurred during database import.",
      });
    } finally {
      setUploading(false);
    }
  };

  const copyToClipboard = (text: string, type: SchemaTab) => {
    navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  // Sample Schemas Code Examples
  const schemasExamples = {
    config: `{
  "config": {
    "vendor": {
      "security_weight": 0.4,
      "financial_weight": 0.3,
      "compliance_weight": 0.3,
      "unlicensed_penalty": 25.0
    },
    "internal": {
      "access_weight": 0.4,
      "phishing_weight": 0.3,
      "training_weight": 0.3,
      "escalation_multiplier": 1.5
    },
    "aml": {
      "velocity_weight": 0.4,
      "jurisdiction_weight": 0.3,
      "pep_weight": 0.3,
      "pep_penalty": 40.0
    },
    "payment": {
      "amount_weight": 0.4,
      "behavior_weight": 0.3,
      "velocity_weight": 0.3,
      "fraud_cutoff": 0.85
    }
  }
}`,
    rules: `{
  "rules": [
    {
      "id": "RULE_CRITICAL_HIGH_RISK_VENDOR",
      "name": "Unregistered Vendor Security Red Flag",
      "description": "Flags vendors operating from blacklisted regions or without ISO certifications.",
      "domain": "vendor",
      "rule_type": "boolean_penalty",
      "severity": "CRITICAL",
      "parameters": {
        "penalty_score": 45.0,
        "is_active": true
      }
    },
    {
      "id": "RULE_HIGH_VELOCITY_WITHDRAWAL",
      "name": "Excessive Short Term AML Velocity",
      "description": "Multiplies risk tier if transactions exceed 10 actions within 2 minutes.",
      "domain": "aml",
      "rule_type": "count_multiplier",
      "severity": "HIGH",
      "parameters": {
        "multiplier": 1.8,
        "count_threshold": 10
      }
    }
  ]
}`,
    database: `{
  "vendors": [
    {
      "id": "VEND-999",
      "name": "Aegis Cyber Defense Ltd",
      "industry": "Cybersecurity",
      "security_score": 92.5,
      "financial_stability": 88.0,
      "regulatory_compliance": 95.0,
      "is_unlicensed": false
    }
  ],
  "employees": [
    {
      "id": "EMP-444",
      "name": "Sarah Connor",
      "role": "Lead Architect",
      "department": "Engineering",
      "sensitive_access_level": 5,
      "phishing_test_fail_rate": 0.0,
      "security_training_completed": true,
      "incident_reports_count": 0
    }
  ]
}`
  };

  return (
    <div className="glass-panel" style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "20px" }}>
      
      {/* Title block */}
      <div style={{ display: "flex", alignItems: "start", justifyContent: "space-between" }}>
        <div>
          <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#fff", display: "flex", alignItems: "center", gap: 8 }}>
            <Upload size={18} color="var(--color-primary)" />
            Data & Configuration Portfolio Importer
          </h3>
          <p style={{ fontSize: "0.82rem", color: "var(--text-med)", marginTop: 4 }}>
            Instantly upload JSON files to inject rules, override parameter weights, or bulk-replace database ledgers.
          </p>
        </div>
        <div style={{
          padding: 6,
          borderRadius: 8,
          background: "rgba(6, 182, 212, 0.06)",
          border: "1px solid rgba(6, 182, 212, 0.15)",
          display: "flex",
          alignItems: "center",
          gap: 6
        }} title="Supports multi-schema auto-detection">
          <HelpCircle size={14} color="var(--color-primary)" />
          <span style={{ fontSize: "0.7rem", color: "var(--color-primary)", fontWeight: 600 }}>Auto-Detect Engine</span>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", alignItems: "stretch" }}>
        
        {/* Dropzone area */}
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          
          <div
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={onButtonClick}
            style={{
              flexGrow: 1,
              minHeight: "180px",
              border: `2px dashed ${dragActive ? "var(--color-primary)" : "rgba(255, 255, 255, 0.1)"}`,
              borderRadius: "12px",
              background: dragActive ? "rgba(6, 182, 212, 0.04)" : "rgba(255, 255, 255, 0.01)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: "20px",
              cursor: "pointer",
              textAlign: "center",
              transition: "all 0.2s ease-in-out",
              boxShadow: dragActive ? "0 0 15px rgba(6, 182, 212, 0.1)" : "none"
            }}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleFileChange}
              style={{ display: "none" }}
            />
            
            <div style={{
              width: "48px",
              height: "48px",
              borderRadius: "50%",
              background: "rgba(255, 255, 255, 0.02)",
              border: "1px solid rgba(255, 255, 255, 0.05)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: "12px"
            }}>
              <FileJson size={22} color={selectedFile ? "var(--color-primary)" : "var(--text-med)"} />
            </div>

            {selectedFile ? (
              <div>
                <p style={{ fontSize: "0.85rem", color: "#fff", fontWeight: 600 }}>{selectedFile.name}</p>
                <p style={{ fontSize: "0.72rem", color: "var(--text-low)", marginTop: 2 }}>
                  {(selectedFile.size / 1024).toFixed(2)} KB • Click to change
                </p>
              </div>
            ) : (
              <div>
                <p style={{ fontSize: "0.85rem", color: "var(--text-high)", fontWeight: 500 }}>
                  Drag & drop your <span style={{ color: "var(--color-primary)", fontWeight: 600 }}>JSON file</span> here
                </p>
                <p style={{ fontSize: "0.72rem", color: "var(--text-low)", marginTop: 4 }}>
                  or click to browse local files
                </p>
              </div>
            )}
          </div>

          {/* Action buttons */}
          {selectedFile && (
            <div style={{ display: "flex", gap: "10px" }}>
              <button
                onClick={handleUpload}
                disabled={uploading}
                className="btn-primary"
                style={{ flexGrow: 1, height: "40px", justifyContent: "center", fontSize: "0.85rem" }}
              >
                {uploading ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Analyzing Portfolio...
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={16} />
                    Import Portfolio Data
                  </>
                )}
              </button>
              <button
                onClick={() => setSelectedFile(null)}
                disabled={uploading}
                className="btn-secondary"
                style={{ height: "40px", padding: "0 16px", fontSize: "0.85rem" }}
              >
                Clear
              </button>
            </div>
          )}

          {/* Inline alert outputs */}
          {status.type === "success" && (
            <div style={{
              background: "rgba(16, 185, 129, 0.08)",
              border: "1px solid rgba(16, 185, 129, 0.2)",
              borderRadius: "10px",
              padding: "12px 14px",
              display: "flex",
              flexDirection: "column",
              gap: "6px",
              animation: "fadeIn 0.3s ease-out"
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <CheckCircle2 size={16} color="var(--risk-low)" />
                <span style={{ fontSize: "0.82rem", fontWeight: 600, color: "#fff" }}>
                  {status.message}
                </span>
              </div>
              {status.details && status.details.length > 0 && (
                <div style={{ 
                  display: "flex", 
                  flexDirection: "column", 
                  gap: "3px", 
                  paddingLeft: "24px",
                  borderLeft: "1px solid rgba(16, 185, 129, 0.15)",
                  marginLeft: "8px"
                }}>
                  {status.details.map((detail, idx) => (
                    <div key={idx} style={{ fontSize: "0.74rem", color: "var(--text-med)", display: "flex", alignItems: "center", gap: 6 }}>
                      <ArrowRight size={10} color="var(--risk-low)" />
                      <span>{detail}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {status.type === "error" && (
            <div style={{
              background: "rgba(239, 68, 68, 0.08)",
              border: "1px solid rgba(239, 68, 68, 0.2)",
              borderRadius: "10px",
              padding: "12px 14px",
              display: "flex",
              alignItems: "start",
              gap: "8px",
              animation: "fadeIn 0.3s ease-out"
            }}>
              <AlertCircle size={16} color="var(--risk-high)" style={{ marginTop: "2px", flexShrink: 0 }} />
              <span style={{ fontSize: "0.8rem", color: "#ff8a8a", fontWeight: 500 }}>
                {status.message}
              </span>
            </div>
          )}
          
        </div>

        {/* Schema Instructions */}
        <div style={{
          display: "flex",
          flexDirection: "column",
          borderRadius: "12px",
          background: "rgba(0, 0, 0, 0.2)",
          border: "1px solid rgba(255, 255, 255, 0.04)",
          overflow: "hidden"
        }}>
          {/* Tab Selector */}
          <div style={{
            display: "flex",
            background: "rgba(255, 255, 255, 0.02)",
            borderBottom: "1px solid rgba(255, 255, 255, 0.04)",
            padding: "4px"
          }}>
            {(["config", "rules", "database"] as SchemaTab[]).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveSchemaTab(tab)}
                style={{
                  flexGrow: 1,
                  background: activeSchemaTab === tab ? "rgba(255, 255, 255, 0.05)" : "transparent",
                  border: "none",
                  borderBottom: activeSchemaTab === tab ? "2px solid var(--color-primary)" : "none",
                  color: activeSchemaTab === tab ? "#fff" : "var(--text-med)",
                  padding: "8px 0",
                  fontSize: "0.75rem",
                  fontWeight: 600,
                  cursor: "pointer",
                  transition: "all 0.15s ease"
                }}
              >
                {tab === "config" && "1. Overrides / Sliders"}
                {tab === "rules" && "2. Risk Rules"}
                {tab === "database" && "3. Bulk Database"}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div style={{ padding: "12px", flexGrow: 1, display: "flex", flexDirection: "column", gap: "8px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: "0.7rem", color: "var(--text-low)", fontWeight: 500 }}>
                {activeSchemaTab === "config" && "Detects weights & thresholds config schema"}
                {activeSchemaTab === "rules" && "Injects custom risk rule items"}
                {activeSchemaTab === "database" && "Replaces in-memory active tables"}
              </span>
              <button
                onClick={() => copyToClipboard(schemasExamples[activeSchemaTab], activeSchemaTab)}
                style={{
                  background: "transparent",
                  border: "none",
                  color: copied === activeSchemaTab ? "var(--risk-low)" : "var(--text-med)",
                  display: "flex",
                  alignItems: "center",
                  gap: 4,
                  fontSize: "0.68rem",
                  cursor: "pointer",
                  padding: "2px 6px",
                  borderRadius: 4,
                  transition: "all 0.15s ease"
                }}
                title="Copy schema template to clipboard"
              >
                <Clipboard size={11} />
                {copied === activeSchemaTab ? "Copied!" : "Copy Template"}
              </button>
            </div>

            <pre style={{
              flexGrow: 1,
              margin: 0,
              background: "rgba(0, 0, 0, 0.4)",
              border: "1px solid rgba(255, 255, 255, 0.03)",
              borderRadius: "8px",
              padding: "10px",
              fontFamily: "var(--font-mono)",
              fontSize: "0.66rem",
              color: "var(--text-high)",
              overflow: "auto",
              maxHeight: "150px",
              lineHeight: 1.4
            }}>
              <code>{schemasExamples[activeSchemaTab]}</code>
            </pre>
          </div>
          
        </div>
        
      </div>
      
    </div>
  );
}
