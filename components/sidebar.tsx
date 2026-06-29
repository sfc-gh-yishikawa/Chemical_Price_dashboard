"use client";

import { BarChart3, DollarSign, Microscope, Bot, TrendingUp, Zap, FlaskConical } from "lucide-react";

interface SidebarProps {
  activePage: string;
  onNavigate: (page: string) => void;
}

const navCategories = [
  {
    category: "Strategic",
    items: [
      { id: "margin-command", label: "マージン管理", icon: BarChart3 },
    ],
  },
  {
    category: "Operational",
    items: [
      { id: "pricing-desk", label: "価格設定デスク", icon: DollarSign },
    ],
  },
  {
    category: "Technical",
    items: [
      { id: "data-science", label: "データサイエンス", icon: FlaskConical },
    ],
  },
  {
    category: "Intelligence",
    items: [
      { id: "market-intelligence", label: "マーケット情報", icon: Microscope },
      { id: "ask-cortex", label: "Ask Cortex", icon: Bot },
    ],
  },
  {
    category: "Data",
    items: [
      { id: "market-data", label: "マーケットデータ", icon: TrendingUp },
    ],
  },
  {
    category: "Optimization",
    items: [
      { id: "pricing-optimizer", label: "価格最適化", icon: Zap },
    ],
  },
];

export function Sidebar({ activePage, onNavigate }: SidebarProps) {
  return (
    <aside
      style={{
        width: 250,
        minHeight: "100vh",
        background: "var(--bg-sidebar)",
        borderRight: "1px solid var(--border-subtle)",
        display: "flex",
        flexDirection: "column",
        padding: "1.25rem 0.75rem",
        overflowY: "auto",
      }}
    >
      <div style={{ padding: "0 0.5rem", marginBottom: "1.5rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <span style={{ fontSize: "1.25rem" }}>🧪</span>
          <span style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--text-primary)" }}>
            Chemicals Pricing
          </span>
        </div>
        <div
          style={{
            fontSize: "0.65rem",
            color: "var(--text-muted)",
            marginTop: "0.25rem",
            paddingLeft: "1.75rem",
          }}
        >
          Supply Chain Optimization
        </div>
      </div>

      <nav style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
        {navCategories.map((cat) => (
          <div key={cat.category} style={{ marginBottom: "0.5rem" }}>
            <div
              style={{
                fontSize: "0.6rem",
                fontWeight: 700,
                color: "var(--text-muted)",
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                padding: "0.25rem 0.75rem",
                marginBottom: "2px",
              }}
            >
              {cat.category}
            </div>
            {cat.items.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.625rem",
                    padding: "0.5rem 0.75rem",
                    borderRadius: "8px",
                    border: "none",
                    cursor: "pointer",
                    width: "100%",
                    textAlign: "left",
                    fontSize: "0.78rem",
                    fontWeight: isActive ? 600 : 400,
                    color: isActive ? "var(--accent-blue)" : "var(--text-secondary)",
                    background: isActive ? "rgba(99, 179, 237, 0.1)" : "transparent",
                    transition: "all 0.15s",
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) e.currentTarget.style.background = "rgba(255,255,255,0.03)";
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) e.currentTarget.style.background = "transparent";
                  }}
                >
                  <Icon size={15} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      <div style={{ marginTop: "auto", padding: "1rem 0.5rem", borderTop: "1px solid var(--border-subtle)" }}>
        <div style={{ fontSize: "0.65rem", color: "var(--text-muted)", marginBottom: "0.5rem", fontWeight: 600 }}>
          🎯 Key KPIs (DRD)
        </div>
        <div style={{ fontSize: "0.6rem", color: "var(--text-secondary)", lineHeight: 1.6 }}>
          <div>• <b>Margin</b>: +5-10% EBITDA via dynamic pricing</div>
          <div>• <b>Inventory</b>: -15% Working Capital</div>
          <div>• <b>Sustainability</b>: 100% carbon traceability</div>
        </div>
        <div style={{ fontSize: "0.65rem", color: "var(--text-muted)", marginTop: "0.75rem", fontWeight: 600 }}>
          🤖 ML Models
        </div>
        <div style={{ fontSize: "0.6rem", color: "var(--text-secondary)", lineHeight: 1.6 }}>
          <div>• Demand Forecasting: XGBoost</div>
          <div>• Price Elasticity: Linear Regression</div>
          <div>• Optimization: scipy.optimize</div>
        </div>
      </div>
    </aside>
  );
}
