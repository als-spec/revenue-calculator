"use client";
import { useState } from "react";

const niches = {
  hvac: {
    label: "HVAC",
    color: "#2563eb",
    glow: "rgba(37,99,235,.10)",
    prospect: "Business name or owner name",
    leaks: [
      {
        id: "missed",
        name: "Missed After-Hours Calls",
        formula: "[missed/wk] × $400 avg service × 4.3 wks",
        fields: [{ id: "missed", label: "Missed calls / week", placeholder: "e.g. 5" }],
        calc: (v) => (v.missed || 0) * 400 * 4.3,
      },
      {
        id: "estimates",
        name: "Dead Estimates",
        formula: "[unsold/mo] × 20% recovery × $2,500 avg install",
        fields: [{ id: "unsold", label: "Unsold estimates / month", placeholder: "e.g. 10" }],
        calc: (v) => (v.unsold || 0) * 0.2 * 2500,
      },
      {
        id: "noshows",
        name: "No-Shows",
        formula: "[no-shows/mo] × $350 avg job value",
        fields: [{ id: "noshows", label: "No-shows / month", placeholder: "e.g. 4" }],
        calc: (v) => (v.noshows || 0) * 350,
      },
    ],
    cta: "Revenue Leak Diagnostic",
    ctaUrl: "https://hvac.alsprofessionalservicesga.com#book",
  },
  chiro: {
    label: "Chiropractic",
    color: "#a78bfa",
    glow: "rgba(167,139,250,.10)",
    prospect: "Practice name or Dr. Last Name",
    leaks: [
      {
        id: "billing",
        name: "Billing-to-Collection Gap",
        formula: "[annual billings] × [denial rate %]",
        fields: [
          { id: "billings", label: "Annual billings ($)", placeholder: "e.g. 723000", prefix: "$" },
          { id: "denial", label: "Denial rate (%)", placeholder: "e.g. 15", suffix: "%" },
        ],
        calc: (v) => ((v.billings || 0) * ((v.denial || 0) / 100)) / 12,
      },
      {
        id: "noshows",
        name: "No-Show Slots",
        formula: "[no-shows/wk] × $65 avg visit × 4.3 wks",
        fields: [{ id: "chiroNoshows", label: "No-shows / week", placeholder: "e.g. 3" }],
        calc: (v) => (v.chiroNoshows || 0) * 65 * 4.3,
      },
      {
        id: "lapsed",
        name: "Lapsed Patients",
        formula: "[lost/mo] × 4 planned visits × $65",
        fields: [{ id: "lapsed", label: "Patients lost / month", placeholder: "e.g. 8" }],
        calc: (v) => (v.lapsed || 0) * 4 * 65,
      },
      {
        id: "docs",
        name: "Documentation Time (Opportunity Cost)",
        formula: "[hrs/evening] × $150/hr × 20 working days",
        fields: [{ id: "docHrs", label: "Hours on notes / evening", placeholder: "e.g. 2" }],
        calc: (v) => (v.docHrs || 0) * 150 * 20,
      },
    ],
    cta: "Practice Recovery Analysis",
    ctaUrl: "https://chiro.alsprofessionalservicesga.com#waitlist",
  },
  medspa: {
    label: "Med Spa",
    color: "#2dd4bf",
    glow: "rgba(45,212,191,.10)",
    prospect: "Med spa name or Dr. Last Name",
    leaks: [
      {
        id: "afterhours",
        name: "Missed After-Hours Bookings",
        formula: "[missed/day] × $600 avg booking × 21.7 work days",
        fields: [{ id: "missedDay", label: "Missed inquiries / day", placeholder: "e.g. 3" }],
        calc: (v) => (v.missedDay || 0) * 600 * 21.7,
      },
      {
        id: "lapsed",
        name: "Lapsed Clients",
        formula: "[lapsed/mo] × $100 avg monthly value",
        fields: [{ id: "msLapsed", label: "Clients lapsed / month", placeholder: "e.g. 12" }],
        calc: (v) => (v.msLapsed || 0) * 100,
      },
      {
        id: "empty",
        name: "Empty Chair Revenue",
        formula: "[empty hrs/wk] × $200/hr × 4.3 wks",
        fields: [{ id: "emptyHrs", label: "Empty chair hours / week", placeholder: "e.g. 5" }],
        calc: (v) => (v.emptyHrs || 0) * 200 * 4.3,
      },
    ],
    cta: "Missed Revenue Analysis",
    ctaUrl: "https://medspa.alsprofessionalservicesga.com#waitlist",
  },
};

const fmt = (n) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export default function RevenueGapCalculator() {
  const [niche, setNiche] = useState("hvac");
  const [vals, setVals] = useState({});
  const [prospect, setProspect] = useState("");
  const [copied, setCopied] = useState(false);

  const n = niches[niche];

  const update = (id, raw) => {
    const num = parseFloat(raw) || 0;
    setVals((prev) => ({ ...prev, [id]: num }));
  };

  const leakResults = n.leaks.map((l) => {
    const monthly = l.calc(vals);
    return { ...l, monthly, annual: monthly * 12 };
  });

  const totalMonthly = leakResults.reduce((s, l) => s + l.monthly, 0);
  const totalAnnual = totalMonthly * 12;

  const copyReport = () => {
    const lines = [
      `REVENUE GAP REPORT — ${n.label.replace(/[^\w\s]/g, "").trim()}`,
      prospect ? `Prospect: ${prospect}` : "",
      `Date: ${new Date().toLocaleDateString()}`,
      "",
      ...leakResults.map((l) => `${l.name}: ${fmt(l.monthly)}/mo (${fmt(l.annual)}/yr)`),
      "",
      `TOTAL MONTHLY GAP: ${fmt(totalMonthly)}`,
      `TOTAL ANNUAL GAP: ${fmt(totalAnnual)}`,
      "",
      "— ALS Professional Services",
      "alsprofessionalservicesga.com",
    ].filter(Boolean).join("\n");

    navigator.clipboard.writeText(lines).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const switchNiche = (key) => {
    setNiche(key);
    setVals({});
    setProspect("");
  };

  return (
    <div style={{ minHeight: "100vh", background: "#06080f", color: "#e2e8f0", fontFamily: "'Inter', system-ui, sans-serif" }}>
      <div style={{ maxWidth: 720, margin: "0 auto", padding: "40px 20px 100px" }}>

        {/* Header */}
        <div style={{ marginBottom: 32 }}>
          <div style={{ fontFamily: "'Poppins', sans-serif", fontSize: 11, fontWeight: 600, letterSpacing: 2, textTransform: "uppercase", color: n.color, marginBottom: 6 }}>
            ALS Professional Services
          </div>
          <h1 style={{ fontFamily: "'Poppins', sans-serif", fontSize: "clamp(22px, 4vw, 28px)", fontWeight: 700, color: "white", margin: "0 0 4px" }}>
            Revenue Gap Calculator
          </h1>
          <p style={{ fontSize: 14, color: "#5a6a80" }}>
            Plug in the prospect's numbers. See the monthly bleed and the annual gap.
          </p>
        </div>

        {/* Niche Tabs */}
        <div style={{ display: "flex", gap: 6, marginBottom: 28, background: "#0d1117", borderRadius: 12, padding: 5, border: "1px solid #1c2538" }}>
          {Object.entries(niches).map(([key, val]) => (
            <button
              key={key}
              onClick={() => switchNiche(key)}
              style={{
                flex: 1,
                padding: "11px 8px",
                borderRadius: 8,
                fontFamily: "'Poppins', sans-serif",
                fontSize: 13,
                fontWeight: 600,
                border: "none",
                cursor: "pointer",
                transition: "all .2s",
                background: niche === key ? val.glow : "transparent",
                color: niche === key ? val.color : "#5a6a80",
                borderBottom: niche === key ? `2px solid ${val.color}` : "2px solid transparent",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
              }}
            >
              <span style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: niche === key ? val.color : "#253048",
                flexShrink: 0,
                transition: "all .2s",
              }} />
              {val.label}
            </button>
          ))}
        </div>

        {/* Prospect Name */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: 1.5, textTransform: "uppercase", color: "#5a6a80", marginBottom: 6 }}>Prospect</div>
          <input
            type="text"
            value={prospect}
            onChange={(e) => setProspect(e.target.value)}
            placeholder={n.prospect}
            style={{
              width: "100%",
              padding: "12px 16px",
              borderRadius: 8,
              border: "1px solid #1c2538",
              background: "#0d1117",
              color: "white",
              fontFamily: "'Inter', sans-serif",
              fontSize: 15,
              outline: "none",
            }}
          />
        </div>

        {/* Leak Cards */}
        {leakResults.map((leak) => (
          <div
            key={leak.id}
            style={{
              background: "#0d1117",
              border: "1px solid #1c2538",
              borderRadius: 12,
              padding: 24,
              marginBottom: 16,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
              <div style={{ fontFamily: "'Poppins', sans-serif", fontSize: 16, fontWeight: 700, color: "white" }}>
                {leak.name}
              </div>
              <div style={{ textAlign: "right", flexShrink: 0, marginLeft: 16 }}>
                <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 15, fontWeight: 600, color: leak.monthly > 0 ? "#f43f5e" : "#5a6a80" }}>
                  {fmt(leak.monthly)}/mo
                </div>
                <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: leak.annual > 0 ? "#f59e0b" : "#5a6a80" }}>
                  {fmt(leak.annual)}/yr
                </div>
              </div>
            </div>

            <div style={{ fontSize: 12, color: "#5a6a80", marginBottom: 16, fontFamily: "'JetBrains Mono', monospace" }}>
              {leak.formula}
            </div>

            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              {leak.fields.map((f) => (
                <div key={f.id} style={{ flex: "1 1 180px" }}>
                  <div style={{ fontSize: 12, color: "#94a3b8", marginBottom: 4 }}>{f.label}</div>
                  <div style={{ position: "relative" }}>
                    {f.prefix && (
                      <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#5a6a80", fontSize: 14 }}>
                        {f.prefix}
                      </span>
                    )}
                    <input
                      type="number"
                      min="0"
                      step={f.id === "docHrs" ? "0.5" : "1"}
                      placeholder={f.placeholder}
                      onChange={(e) => update(f.id, e.target.value)}
                      style={{
                        width: "100%",
                        padding: `10px ${f.suffix ? "36px" : "14px"} 10px ${f.prefix ? "28px" : "14px"}`,
                        borderRadius: 8,
                        border: `1px solid #253048`,
                        background: "#151b28",
                        color: "white",
                        fontFamily: "'JetBrains Mono', monospace",
                        fontSize: 14,
                        outline: "none",
                      }}
                    />
                    {f.suffix && (
                      <span style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", color: "#5a6a80", fontSize: 14 }}>
                        {f.suffix}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* Total Bar */}
        <div
          style={{
            background: `linear-gradient(135deg, ${n.glow}, #0d1117)`,
            border: `1px solid ${n.color}33`,
            borderRadius: 12,
            padding: "28px 24px",
            marginTop: 24,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 16,
          }}
        >
          <div>
            <div style={{ fontSize: 12, textTransform: "uppercase", letterSpacing: 1.5, color: "#94a3b8", marginBottom: 4 }}>
              Total Revenue Gap
            </div>
            <div style={{ fontFamily: "'Poppins', sans-serif", fontSize: "clamp(24px, 5vw, 36px)", fontWeight: 800, color: totalMonthly > 0 ? "#f43f5e" : "#5a6a80" }}>
              {fmt(totalMonthly)}<span style={{ fontSize: 16, fontWeight: 500, color: "#94a3b8" }}>/month</span>
            </div>
            <div style={{ fontFamily: "'Poppins', sans-serif", fontSize: 14, color: totalAnnual > 0 ? "#f59e0b" : "#5a6a80", marginTop: 2 }}>
              {fmt(totalAnnual)} per year
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <button
              onClick={copyReport}
              style={{
                padding: "10px 20px",
                borderRadius: 8,
                background: copied ? "#10b981" : n.color,
                color: "white",
                border: "none",
                fontFamily: "'Inter', sans-serif",
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
                transition: "all .2s",
                marginBottom: 8,
              }}
            >
              {copied ? "✓ Copied" : "Copy Report"}
            </button>
            <div style={{ fontSize: 11, color: "#5a6a80" }}>
              Paste into proposals or emails
            </div>
          </div>
        </div>

        {/* Breakdown */}
        {totalMonthly > 0 && (
          <div style={{ background: "#0d1117", border: "1px solid #1c2538", borderRadius: 12, padding: 24, marginTop: 24 }}>
            <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: 1.5, textTransform: "uppercase", color: "#5a6a80", marginBottom: 16 }}>
              Breakdown
            </div>
            {leakResults.filter((l) => l.monthly > 0).map((l) => (
              <div
                key={l.id}
                style={{ display: "grid", gridTemplateColumns: "1fr 100px 110px", gap: 8, padding: "6px 0", color: "#94a3b8", alignItems: "baseline" }}
              >
                <div>{l.name}</div>
                <div style={{ textAlign: "right", fontFamily: "'JetBrains Mono', monospace", color: "#f43f5e", fontSize: 13 }}>
                  {fmt(l.monthly)}/mo
                </div>
                <div style={{ textAlign: "right", fontFamily: "'JetBrains Mono', monospace", color: "#f59e0b", fontSize: 13 }}>
                  {fmt(l.annual)}/yr
                </div>
              </div>
            ))}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 100px 110px",
                gap: 8,
                padding: "10px 0 0",
                marginTop: 8,
                borderTop: "1px solid #1c2538",
                color: "white",
                fontWeight: 600,
              }}
            >
              <div>Total</div>
              <div style={{ textAlign: "right", fontFamily: "'JetBrains Mono', monospace", color: "#f43f5e", fontSize: 14 }}>
                {fmt(totalMonthly)}/mo
              </div>
              <div style={{ textAlign: "right", fontFamily: "'JetBrains Mono', monospace", color: "#f59e0b", fontSize: 14 }}>
                {fmt(totalAnnual)}/yr
              </div>
            </div>
          </div>
        )}

        {/* CTA */}
        {totalMonthly > 0 && (
          <div style={{ textAlign: "center", marginTop: 40 }}>
            <p style={{ fontSize: 15, color: "#94a3b8", marginBottom: 16 }}>
              Want to see exactly where this revenue is going — and how to recover it?
            </p>
            <a
              href={n.ctaUrl}
              style={{
                display: "inline-block",
                padding: "16px 40px",
                background: n.color,
                color: "white",
                fontFamily: "'Poppins', sans-serif",
                fontWeight: 700,
                fontSize: 16,
                borderRadius: 12,
                textDecoration: "none",
                transition: "all .2s",
              }}
            >
              Book a Free {n.cta} →
            </a>
          </div>
        )}

        {/* Footer */}
        <div style={{ textAlign: "center", marginTop: 64, fontSize: 12, color: "#5a6a80", lineHeight: 1.8 }}>
          <p>ALS Professional Services · <a href="https://alsprofessionalservicesga.com" style={{ color: n.color, textDecoration: "none" }}>alsprofessionalservicesga.com</a></p>
          <p>Smart AI. Real Results. No Fluff.</p>
        </div>
      </div>
    </div>
  );
}
