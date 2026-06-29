"use client";

import { useEffect, useState } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar } from "recharts";

const COLORS = { green: "#48bb78", blue: "#63b3ed", red: "#fc8181", orange: "#f6ad55", purple: "#9f7aea" };
const BAR_COLORS = ["#48bb78", "#63b3ed", "#ed8936", "#9f7aea", "#38b2ac", "#ed64a6", "#f6ad55", "#fc8181"];

export function MarginCommand() {
  const [kpi, setKpi] = useState<any>(null);
  const [spread, setSpread] = useState<any[]>([]);
  const [quality, setQuality] = useState<any[]>([]);
  const [waterfall, setWaterfall] = useState<any[]>([]);
  const [regional, setRegional] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/kpi").then(r => r.json()).then(setKpi);
    fetch("/api/deals?type=spread").then(r => r.json()).then(setSpread);
    fetch("/api/deals?type=quality").then(r => r.json()).then(setQuality);
    fetch("/api/deals?type=waterfall").then(r => r.json()).then(setWaterfall);
    fetch("/api/deals?type=regional").then(r => r.json()).then(setRegional);
    fetch("/api/deals?type=alerts").then(r => r.json()).then(setAlerts);
  }, []);

  const PIE_COLORS: Record<string, string> = { "有効": COLORS.green, "完了": COLORS.blue, "未解決": COLORS.red };

  return (
    <div>
      <h1 style={{ fontSize: "1.75rem", fontWeight: 700, marginBottom: "0.25rem" }}>📊 マージン管理</h1>
      <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginBottom: "1.5rem" }}>
        戦略画面 • VP商務 • 直近30日間のパフォーマンス
      </p>

      {/* KPI カード */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: "0.75rem", marginBottom: "1.5rem" }}>
        {kpi && [
          { label: "総収益", value: `$${(Number(kpi.TOTAL_REVENUE)/1000000).toFixed(1)}M`, color: COLORS.green },
          { label: "総マージン", value: `$${(Number(kpi.TOTAL_MARGIN)/1000000).toFixed(1)}M`, color: COLORS.blue },
          { label: "平均マージン率", value: `${Number(kpi.AVG_MARGIN_PCT).toFixed(1)}%`, color: COLORS.purple },
          { label: "取引量 (MT)", value: `${(Number(kpi.TOTAL_VOLUME)/1000).toFixed(0)}K`, color: COLORS.orange },
          { label: "低価格取引", value: Number(kpi.UNRESOLVED_DEALS).toString(), color: COLORS.red },
        ].map((m, i) => (
          <div key={i} className="card">
            <div className="metric-label">{m.label}</div>
            <div className="metric-value" style={{ color: m.color }}>{m.value}</div>
          </div>
        ))}
      </div>

      {/* チャート行 */}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "1rem", marginBottom: "1.5rem" }}>
        <div className="card">
          <div className="section-title">価格 vs コストスプレッド</div>
          <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", marginBottom: "0.5rem" }}>原料コスト上昇を転嫁できているか？</div>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={spread}>
              <XAxis dataKey="DEAL_DATE" tick={{ fontSize: 10, fill: "var(--text-muted)" }} />
              <YAxis tick={{ fontSize: 10, fill: "var(--text-muted)" }} />
              <Tooltip contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--border-color)" }} />
              <Line type="monotone" dataKey="AVG_SELLING_PRICE" stroke={COLORS.green} dot={false} strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <div className="section-title">取引品質</div>
          <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", marginBottom: "0.5rem" }}>マージンステータス分布</div>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={quality} dataKey="CNT" nameKey="STATUS" cx="50%" cy="50%" innerRadius={60} outerRadius={90}>
                {quality.map((entry, i) => (
                  <Cell key={i} fill={PIE_COLORS[entry.STATUS] || COLORS.blue} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--border-color)" }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 下段行 */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1.5rem" }}>
        <div className="card">
          <div className="section-title">カテゴリ別マージン</div>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={waterfall}>
              <XAxis dataKey="PRODUCT_CATEGORY" tick={{ fontSize: 10, fill: "var(--text-muted)" }} />
              <YAxis tick={{ fontSize: 10, fill: "var(--text-muted)" }} />
              <Tooltip contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--border-color)" }} />
              <Bar dataKey="CATEGORY_MARGIN" radius={[4, 4, 0, 0]}>
                {waterfall.map((_, i) => <Cell key={i} fill={BAR_COLORS[i % BAR_COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <div className="section-title">地域別パフォーマンス</div>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={regional}>
              <XAxis dataKey="REGION" tick={{ fontSize: 10, fill: "var(--text-muted)" }} />
              <YAxis tick={{ fontSize: 10, fill: "var(--text-muted)" }} />
              <Tooltip contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--border-color)" }} />
              <Bar dataKey="TOTAL_MARGIN" radius={[4, 4, 0, 0]}>
                {regional.map((_, i) => <Cell key={i} fill={BAR_COLORS[i % BAR_COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* アラート */}
      <div className="card">
        <div className="section-title">原料アラート</div>
        <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", marginBottom: "0.75rem" }}>市場価格の変動</div>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          {alerts.map((a, i) => (
            <div key={i} style={{ fontSize: "0.8rem", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.75rem 1rem", background: "rgba(246, 173, 85, 0.05)", border: "1px solid rgba(246, 173, 85, 0.2)", borderRadius: 8 }}>
              <strong style={{ color: "var(--text-primary)" }}>{a.FEEDSTOCK_NAME}</strong>
              <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                <span style={{ color: "var(--text-primary)", fontWeight: 600 }}>${Number(a.PRICE_PER_MT).toLocaleString()}</span>
                <span style={{ color: Number(a.CHANGE_PCT) < 0 ? "var(--accent-red)" : "var(--accent-green)", fontWeight: 600 }}>
                  📉 {a.CHANGE_PCT}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
