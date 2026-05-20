import io
import pandas as pd
from datetime import datetime
from typing import List, Dict, Any

# ReportLab imports
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT

# Core engines
from app.database import VENDORS, EMPLOYEES, TRANSACTIONS, PAYMENTS
from app.config import active_config
from app.risk_engines.vendor import calculate_vendor_risk, get_vendor_risk_tier
from app.risk_engines.internal import calculate_internal_risk, get_internal_risk_tier
from app.risk_engines.aml import calculate_aml_risk, get_aml_risk_tier
from app.risk_engines.payment import calculate_payment_risk, get_payment_risk_tier

def compile_all_data() -> List[Dict[str, Any]]:
    """
    Recalculates risk scores for all mock database items and flattens them into a clean list of dictionaries.
    """
    records = []
    
    # 1. Vendors
    for v in VENDORS:
        score = calculate_vendor_risk(v)
        tier = get_vendor_risk_tier(score)
        records.append({
            "Domain": "Vendor",
            "Entity ID": v["id"],
            "Entity Name": v["name"],
            "Risk Score": round(score, 1),
            "Risk Tier": tier,
            "Details": f"Vulnerability: {v['vulnerability_score']:.1f}, Compliance: SOC2={v['soc2_certified']}, ISO={v['iso27001_certified']}, SLA={v['sla_compliance_rate']:.1%}, Incidents: {v['incident_history_count']}"
        })
        
    # 2. Employees
    for e in EMPLOYEES:
        score = calculate_internal_risk(e)
        tier = get_internal_risk_tier(score)
        records.append({
            "Domain": "Internal",
            "Entity ID": e["id"],
            "Entity Name": e["name"],
            "Risk Score": round(score, 1),
            "Risk Tier": tier,
            "Details": f"Login Anomalies: {e['login_anomalies_count']}, Access Violations: {e['access_violations_count']}, Exfil Triggers: {e['exfiltration_triggers_count']}, System Errors: {e['operational_errors_rate']:.1%}"
        })
        
    # 3. AML Transactions
    for t in TRANSACTIONS:
        score = calculate_aml_risk(t)
        tier = get_aml_risk_tier(score)
        records.append({
            "Domain": "AML",
            "Entity ID": t["id"],
            "Entity Name": t["entity_name"],
            "Risk Score": round(score, 1),
            "Risk Tier": tier,
            "Details": f"Velocity Breach Rate: {t['velocity_threshold_breach_rate']:.1%}, Round Trips: {t['round_trip_count']}, PEP: {t['pep_status']}, High-Risk Jurisdiction: {t['high_risk_jurisdiction_flag']}, Amount: ${t['amount']:,.2f}"
        })
        
    # 4. Payments
    for p in PAYMENTS:
        score = calculate_payment_risk(p)
        tier = get_payment_risk_tier(score, p["fraud_probability"])
        records.append({
            "Domain": "Payment",
            "Entity ID": p["id"],
            "Entity Name": p["customer_name"],
            "Risk Score": round(score, 1),
            "Risk Tier": tier,
            "Details": f"Amount: ${p['amount']:,.2f}, Fraud Prob: {p['fraud_probability']:.2f}, Gateway Errors: {p['gateway_error_frequency']:.1%}, Chargebacks: {p['chargeback_history_rate']:.1%}"
        })
        
    return records

def generate_csv_report() -> str:
    """
    Compiles database state and returns a UTF-8 CSV string using Pandas.
    """
    data = compile_all_data()
    df = pd.DataFrame(data)
    df = df.sort_values(by="Risk Score", ascending=False)
    
    # Save to string buffer
    csv_buffer = io.StringIO()
    df.to_csv(csv_buffer, index=False)
    return csv_buffer.getvalue()

def generate_pdf_report() -> bytes:
    """
    Compiles database state and generates a beautiful, publication-quality executive PDF report
    using ReportLab Flowables. Returns bytes.
    """
    buffer = io.BytesIO()
    
    # Setup document geometry (Margins: 0.5 inch / 36 pt)
    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        leftMargin=36,
        rightMargin=36,
        topMargin=36,
        bottomMargin=36
    )
    
    styles = getSampleStyleSheet()
    
    # Custom high-fidelity styles
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=24,
        leading=28,
        textColor=colors.HexColor('#0F172A'), # Charcoal Slate
        spaceAfter=6
    )
    
    subtitle_style = ParagraphStyle(
        'DocSubtitle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=10,
        leading=14,
        textColor=colors.HexColor('#64748B'), # Cool grey
        spaceAfter=20
    )
    
    h1_style = ParagraphStyle(
        'SectionH1',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=14,
        leading=18,
        textColor=colors.HexColor('#1E3A8A'), # Navy blue
        spaceBefore=15,
        spaceAfter=8,
        keepWithNext=True
    )
    
    body_style = ParagraphStyle(
        'BodyTextCustom',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9.5,
        leading=13.5,
        textColor=colors.HexColor('#334155'),
        spaceAfter=10
    )
    
    table_text_style = ParagraphStyle(
        'TableText',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8.5,
        leading=11,
        textColor=colors.HexColor('#1E293B')
    )
    
    table_header_style = ParagraphStyle(
        'TableHeader',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=9,
        leading=12,
        textColor=colors.white
    )
    
    # Tier cell highlights
    tier_high_style = ParagraphStyle('T_High', parent=table_text_style, fontName='Helvetica-Bold', textColor=colors.HexColor('#DC2626'))
    tier_med_style = ParagraphStyle('T_Med', parent=table_text_style, fontName='Helvetica-Bold', textColor=colors.HexColor('#D97706'))
    tier_low_style = ParagraphStyle('T_Low', parent=table_text_style, fontName='Helvetica-Bold', textColor=colors.HexColor('#059669'))
    tier_blocked_style = ParagraphStyle('T_Blocked', parent=table_text_style, fontName='Helvetica-Bold', textColor=colors.HexColor('#7F1D1D'))

    story = []
    
    # Header block
    story.append(Paragraph("Enterprise Risk Management (ERM) Platform", title_style))
    curr_time = datetime.now().strftime("%B %d, %Y %I:%M %p")
    story.append(Paragraph(f"EXECUTIVE PORTFOLIO RISK SUMMARY  |  GENERATED: {curr_time}", subtitle_style))
    story.append(Spacer(1, 10))
    
    # Executive Summary Paragraph
    summary_text = (
        "<b>Executive Narrative:</b> This report presents a unified cross-domain view of corporate vulnerability, compliance, "
        "operational violations, money laundering vectors, and checkout payment fraudulent attempts. "
        "Calculations are computed dynamically using formula weights defined inside the active administration console. "
        "Items flagged with risk scores above 70 require immediate mitigation and incident ticketing."
    )
    story.append(Paragraph(summary_text, body_style))
    story.append(Spacer(1, 10))
    
    # Section 1: Active Dynamic Configurations
    story.append(Paragraph("1. Dynamic Risk Parameter Configuration", h1_style))
    
    config_intro = (
        "Below are the active weights and penalty criteria used to evaluate scores in this report."
    )
    story.append(Paragraph(config_intro, body_style))
    
    v = active_config.vendor
    i = active_config.internal
    a = active_config.aml
    p = active_config.payment
    
    config_data = [
        [Paragraph("Domain", table_header_style), Paragraph("Tunable Parameters / Weight Allocation Metrics", table_header_style)],
        [
            Paragraph("<b>Vendor Risk</b>", table_text_style),
            Paragraph(f"Vuln Weight: {v.weight_vuln:.2f} | SLA Weight: {v.weight_sla:.2f} | Incidents Weight: {v.weight_incidents:.2f}<br/>SOC2 Penalty: +{v.penalty_soc2} pts | ISO Penalty: +{v.penalty_iso27001} pts", table_text_style)
        ],
        [
            Paragraph("<b>Internal Risk</b>", table_text_style),
            Paragraph(f"Login Anomalies Weight: {i.weight_login:.2f} | Access Violations Weight: {i.weight_access:.2f}<br/>Exfil Weight: {i.weight_exfil:.2f} | Systems Error Weight: {i.weight_errors:.2f}", table_text_style)
        ],
        [
            Paragraph("<b>AML Risk</b>", table_text_style),
            Paragraph(f"Velocity Weight: {a.weight_velocity:.2f} | Round-Trip Weight: {a.weight_roundtrip:.2f}<br/>PEP Penalty: +{a.penalty_pep} pts | Jurisdiction Penalty: +{a.penalty_jurisdiction} pts | Cash Ceiling: ${a.velocity_ceiling:,.0f}", table_text_style)
        ],
        [
            Paragraph("<b>Payment Risk</b>", table_text_style),
            Paragraph(f"Amount Weight: {p.weight_amount:.2f} | ML Fraud Weight: {p.weight_fraud:.2f}<br/>Gateway Err Weight: {p.weight_gateway_error:.2f} | Chargeback Weight: {p.weight_chargeback:.2f} | Fraud Cutoff: {p.fraud_cutoff:.2%}", table_text_style)
        ]
    ]
    
    # 540 pt width (letter size width is 612 pt - 72 pt margins = 540 pt)
    config_table = Table(config_data, colWidths=[110, 430])
    config_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#1E3A8A')),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('BOTTOMPADDING', (0,0), (-1,0), 6),
        ('TOPPADDING', (0,0), (-1,0), 6),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#E2E8F0')),
        ('BACKGROUND', (0,1), (-1,-1), colors.HexColor('#F8FAFC')),
        ('BOTTOMPADDING', (0,1), (-1,-1), 8),
        ('TOPPADDING', (0,1), (-1,-1), 8),
    ]))
    story.append(config_table)
    story.append(Spacer(1, 15))
    
    # Section 2: Critical High-Risk Threats (Score > 70)
    story.append(Paragraph("2. Prioritized Mitigation Action Items (High Risk Score &gt; 70)", h1_style))
    
    raw_data = compile_all_data()
    high_risk_items = [r for r in raw_data if r["Risk Score"] >= 70.0]
    high_risk_sorted = sorted(high_risk_items, key=lambda x: x["Risk Score"], reverse=True)
    
    if not high_risk_sorted:
        story.append(Paragraph("No critical high-risk items currently identified under present configurations.", body_style))
    else:
        threats_data = [
            [
                Paragraph("Domain", table_header_style),
                Paragraph("Entity", table_header_style),
                Paragraph("Score", table_header_style),
                Paragraph("Status", table_header_style),
                Paragraph("Primary Violations & Vulnerability Vectors", table_header_style)
            ]
        ]
        
        for item in high_risk_sorted:
            t_style = tier_blocked_style if item["Risk Tier"] == "BLOCKED" else tier_high_style
            threats_data.append([
                Paragraph(item["Domain"], table_text_style),
                Paragraph(f"<b>{item['Entity ID']}</b> - {item['Entity Name']}", table_text_style),
                Paragraph(str(item["Risk Score"]), t_style),
                Paragraph(item["Risk Tier"], t_style),
                Paragraph(item["Details"], table_text_style)
            ])
            
        threats_table = Table(threats_data, colWidths=[65, 120, 45, 60, 250])
        threats_table.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#991B1B')), # Crimson Header
            ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
            ('BOTTOMPADDING', (0,0), (-1,0), 6),
            ('TOPPADDING', (0,0), (-1,0), 6),
            ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#FCA5A5')),
            ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.HexColor('#FEF2F2'), colors.white]),
            ('BOTTOMPADDING', (0,1), (-1,-1), 6),
            ('TOPPADDING', (0,1), (-1,-1), 6),
        ]))
        story.append(threats_table)
        
    story.append(Spacer(1, 15))
    
    # Section 3: Full Portfolio Ledger (Summary Table)
    story.append(Paragraph("3. Full Portfolio Risk Ledger", h1_style))
    story.append(Paragraph("An aggregated list of evaluated entities across all organizational categories.", body_style))
    
    # Sort remaining ledger by score descending
    full_ledger = sorted(raw_data, key=lambda x: x["Risk Score"], reverse=True)
    
    ledger_data = [
        [
            Paragraph("Domain", table_header_style),
            Paragraph("Entity", table_header_style),
            Paragraph("Score", table_header_style),
            Paragraph("Tier", table_header_style),
            Paragraph("Primary Risk Indicators", table_header_style)
        ]
    ]
    
    for item in full_ledger:
        # Resolve tier styling
        tier = item["Risk Tier"]
        if tier in ["HIGH", "CRITICAL"]:
            st = tier_high_style
        elif tier == "BLOCKED":
            st = tier_blocked_style
        elif tier == "MEDIUM":
            st = tier_med_style
        else:
            st = tier_low_style
            
        ledger_data.append([
            Paragraph(item["Domain"], table_text_style),
            Paragraph(f"<b>{item['Entity ID']}</b> - {item['Entity Name']}", table_text_style),
            Paragraph(str(item["Risk Score"]), table_text_style),
            Paragraph(tier, st),
            Paragraph(item["Details"], table_text_style)
        ])
        
    ledger_table = Table(ledger_data, colWidths=[65, 120, 45, 60, 250])
    ledger_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#334155')), # Slate Header
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('BOTTOMPADDING', (0,0), (-1,0), 6),
        ('TOPPADDING', (0,0), (-1,0), 6),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#CBD5E1')),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.HexColor('#F8FAFC'), colors.white]),
        ('BOTTOMPADDING', (0,1), (-1,-1), 5),
        ('TOPPADDING', (0,1), (-1,-1), 5),
    ]))
    
    story.append(ledger_table)
    
    # Build Document
    doc.build(story)
    
    pdf_bytes = buffer.getvalue()
    buffer.close()
    return pdf_bytes
