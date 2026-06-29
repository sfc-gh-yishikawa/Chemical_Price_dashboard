"use client";

import { useEffect, useState } from "react";
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";

const COLORS = ["#48bb78", "#63b3ed", "#ed64a6", "#f6ad55", "#9f7aea", "#fc8181"];

export function MarketData() {
  const [activeTab, setActiveTab] = useState("price-indices");
  const [indices, setIndices] = useState<string[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [priceData, setPriceData] = useState<any[]>([]);
  const [feedstock, setFeedstock] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/market?type=indices").then(r => r.json()).then(d => {
      const codes = d.map((r: any) => r.INDEX_CODE);
      setIndices(codes);
      setSelected(codes.slice(0, 3));
    });
    fetch("/api/market?type=feedstock").then(r => r.json()).then(setFeedstock);
  }, []);

  useEffect(() => {
    if (selected.length > 0) {
      fetch(`/api/market?type=prices&codes=${selected.join(",")}`).then(r => r.json()).then(data => {
        const grouped: Record<string, any> = {};
        data.forEach((r: any) => {
          if (!grouped[r.PRICE_DATE]) grouped[r.PRICE_DATE] = { date: r.PRICE_DATE };
          grouped[r.PRICE_DATE][r.INDEX_CODE] = r.INDEX_VALUE;
        });
        setPriceData(Object.values(grouped));
      });
    }
  }, [selected]);

  const feedstockGrouped = (() => {
    const g: Record<string, any> = {};
    feedstock.forEach(r => {
      if (!g[r.PRICE_DATE]) g[r.PRICE_DATE] = { date: r.PRICE_DATE };
      g[r.PRICE_DATE][r.FEEDSTOCK_NAME] = r.PRICE_PER_MT;
    });
    return Object.values(g);
  })();

  const feedstockNames = [...new Set(feedstock.map(r => r.FEEDSTOCK_NAME))];

  const tabs = [
    { id: "price-indices", label: "📈 価格指数" },
    { id: "all-indicators", label: "📊 全指標" },
    { id: "enhanced-margins", label: "📊 拡張マージン" },
  ];

  return (
    <div>
      <h1 style={{ fontSize: "1.75rem", fontWeight: 700, marginBottom: "0.25rem" }}>📈 マーケットデータダッシュボード</h1>
      <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", fontStyle: "italic", marginBottom: "1rem" }}>
        Snowflake Marketplace からのリアルタイム商品価格＆経済指標
      </p>

      {/* データソースバッジ */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "0.75rem", marginBottom: "1rem" }}>
        {["Marketplace DB", "燃料油CPI", "コアCPI", "鉱工業生産"].map(src => (
          <div key={src} style={{ background: "var(--bg-card)", borderRadius: 8, padding: "0.75rem 1rem", border: "1px solid var(--border-subtle)", display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <span style={{ color: "var(--accent-green)", fontWeight: 700 }}>✅</span>
            <span style={{ fontSize: "0.8rem", color: "var(--text-primary)" }}>{src}</span>
          </div>
        ))}
      </div>

      {/* ステータスバナー */}
      <div style={{ background: "rgba(72, 187, 120, 0.08)", border: "1px solid rgba(72, 187, 120, 0.3)", borderRadius: 8, padding: "0.75rem 1rem", marginBottom: "1.5rem" }}>
        <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
          🎉 <b style={{ color: "var(--accent-green)" }}>リアルマーケットデータ接続中！</b> Snowflake Public Data (Free) からのデータ
        </span>
      </div>

      {/* タブ */}
      <div style={{ display: "flex", gap: "1.5rem", marginBottom: "1.5rem", borderBottom: "1px solid var(--border-subtle)", paddingBottom: "0.5rem" }}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              background: "none", border: "none", cursor: "pointer", fontSize: "0.85rem",
              color: activeTab === tab.id ? "var(--accent-blue)" : "var(--text-muted)",
              fontWeight: activeTab === tab.id ? 600 : 400,
              borderBottom: activeTab === tab.id ? "2px solid var(--accent-blue)" : "none",
              paddingBottom: "0.5rem",
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* タブコンテンツ */}
      {activeTab === "price-indices" && (
        <div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginBottom: "1rem" }}>
            {indices.map(idx => (
              <button
                key={idx}
                onClick={() => setSelected(prev => prev.includes(idx) ? prev.filter(x => x !== idx) : [...prev, idx])}
                style={{
                  padding: "0.4rem 0.75rem", borderRadius: 6, fontSize: "0.75rem", cursor: "pointer",
                  border: selected.includes(idx) ? "1px solid var(--accent-blue)" : "1px solid var(--border-subtle)",
                  background: selected.includes(idx) ? "rgba(99,179,237,0.1)" : "var(--bg-card)",
                  color: selected.includes(idx) ? "var(--accent-blue)" : "var(--text-secondary)",
                }}
              >
                {idx}
              </button>
            ))}
          </div>
          <div style={{ height: 350 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={priceData}>
                <XAxis dataKey="date" tick={{ fontSize: 9, fill: "var(--text-muted)" }} />
                <YAxis tick={{ fontSize: 10, fill: "var(--text-muted)" }} />
                <Tooltip contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--border-subtle)" }} />
                <Legend wrapperStyle={{ fontSize: "0.7rem" }} />
                {selected.map((s, i) => (
                  <Line key={s} type="monotone" dataKey={s} stroke={COLORS[i % COLORS.length]} dot={false} strokeWidth={2} />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {activeTab === "all-indicators" && (
        <div>
          <h3 style={{ fontSize: "1.1rem", fontWeight: 600, marginBottom: "0.5rem" }}>全経済指標</h3>
          <p style={{ color: "var(--text-muted)", fontSize: "0.8rem", fontStyle: "italic", marginBottom: "1rem" }}>マーケットプレイスデータの統合ビュー</p>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", fontSize: "0.8rem", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid var(--border-subtle)" }}>
                  <th style={{ padding: "0.75rem", textAlign: "left", color: "var(--text-muted)" }}>日付</th>
                  <th style={{ padding: "0.75rem", textAlign: "left", color: "var(--text-muted)" }}>指数コード</th>
                  <th style={{ padding: "0.75rem", textAlign: "right", color: "var(--text-muted)" }}>指数値</th>
                  <th style={{ padding: "0.75rem", textAlign: "left", color: "var(--text-muted)" }}>データソース</th>
                </tr>
              </thead>
              <tbody>
                {priceData.slice(0, 10).map((row, i) => {
                  const entries = Object.entries(row).filter(([k]) => k !== "date");
                  return entries.map(([code, value], j) => (
                    <tr key={`${i}-${j}`} style={{ borderBottom: "1px solid var(--border-subtle)" }}>
                      <td style={{ padding: "0.6rem 0.75rem", color: "var(--text-secondary)" }}>{row.date}</td>
                      <td style={{ padding: "0.6rem 0.75rem", color: "var(--text-primary)" }}>{code}</td>
                      <td style={{ padding: "0.6rem 0.75rem", textAlign: "right", color: "var(--text-primary)" }}>{Number(value).toFixed(3)}</td>
                      <td style={{ padding: "0.6rem 0.75rem", color: "var(--text-muted)" }}>SNOWFLAKE_PUBLIC_DATA_FREE</td>
                    </tr>
                  ));
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "enhanced-margins" && (
        <div>
          <h3 style={{ fontSize: "1.1rem", fontWeight: 600, marginBottom: "0.25rem" }}>鉱工業生産指数</h3>
          <p style={{ color: "var(--text-muted)", fontSize: "0.8rem", marginBottom: "1rem" }}>鉱工業生産: 留出燃料油 (指数: 2017年 = 100)</p>
          <div style={{ height: 350 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={feedstockGrouped.slice(-60)}>
                <XAxis dataKey="date" tick={{ fontSize: 9, fill: "var(--text-muted)" }} />
                <YAxis tick={{ fontSize: 10, fill: "var(--text-muted)" }} label={{ value: "指数値", angle: -90, position: "insideLeft", fill: "var(--text-muted)", fontSize: 10 }} />
                <Tooltip contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--border-subtle)" }} />
                <Area type="monotone" dataKey={feedstockNames[0] || "value"} stroke="#48bb78" fill="rgba(72, 187, 120, 0.3)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* 原料トレンド */}
      <div style={{ marginTop: "2rem" }}>
        <h3 style={{ fontSize: "1.1rem", fontWeight: 600, marginBottom: "0.5rem" }}>💰 原料価格トレンド</h3>
        <div style={{ height: 300 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={feedstockGrouped.slice(-120)}>
              <XAxis dataKey="date" tick={{ fontSize: 9, fill: "var(--text-muted)" }} />
              <YAxis tick={{ fontSize: 10, fill: "var(--text-muted)" }} />
              <Tooltip contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--border-subtle)" }} />
              <Legend wrapperStyle={{ fontSize: "0.7rem" }} />
              {feedstockNames.map((name, i) => (
                <Line key={name} type="monotone" dataKey={name} stroke={COLORS[i % COLORS.length]} dot={false} strokeWidth={1.5} />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
