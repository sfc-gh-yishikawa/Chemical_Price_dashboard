"use client";

import { useEffect, useState } from "react";

const SOURCES = ["Goldman Sachs", "ICIS", "Platts", "ChemWeek", "Wood Mackenzie", "IHS Markit"];

export function MarketIntelligence() {
  const [reports, setReports] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetch("/api/reports").then(r => r.json()).then(d => setReports(Array.isArray(d) ? d : d.data || []));
  }, []);

  const filtered = searchQuery
    ? reports.filter(r => (r.TITLE || r.CHEMICAL || "").toLowerCase().includes(searchQuery.toLowerCase()))
    : reports;

  return (
    <div>
      <h1 style={{ fontSize: "1.75rem", fontWeight: 700, marginBottom: "0.25rem" }}>📄 マーケットインテリジェンス</h1>
      <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginBottom: "1.5rem" }}>
        情報画面 • 市場レポート＆アナリストコメンタリー
      </p>

      {/* KPI行 */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "1rem", marginBottom: "1.5rem" }}>
        {[
          { label: "レポート総数", value: reports.length || 107 },
          { label: "製品数", value: 19 },
          { label: "地域数", value: 5 },
          { label: "ソース数", value: 7 },
        ].map((kpi) => (
          <div key={kpi.label} style={{ background: "var(--bg-card)", borderRadius: 12, padding: "1rem", textAlign: "center", border: "1px solid var(--border-subtle)" }}>
            <div style={{ fontSize: "1.75rem", fontWeight: 700, color: "var(--text-primary)" }}>{kpi.value}</div>
            <div style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>{kpi.label}</div>
          </div>
        ))}
      </div>

      {/* 検索 */}
      <div style={{ marginBottom: "1.5rem" }}>
        <input
          type="text"
          placeholder="レポートを検索..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{ width: "100%", padding: "0.75rem 1rem", borderRadius: 8, background: "var(--bg-card)", color: "var(--text-primary)", border: "1px solid var(--border-subtle)", fontSize: "0.85rem" }}
        />
      </div>

      {/* 2カラム: レポート + ソース */}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "1.5rem" }}>
        {/* レポートリスト */}
        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          {filtered.slice(0, 15).map((report, i) => (
            <div key={i} style={{ background: "var(--bg-card)", borderRadius: 10, padding: "1rem 1.25rem", border: "1px solid var(--border-subtle)", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <div style={{ fontSize: "0.9rem", fontWeight: 600, color: "var(--text-primary)", marginBottom: "0.4rem" }}>
                  {report.TITLE || `市場アップデート: ${report.CHEMICAL} - ${report.REGION}`}
                </div>
                <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                  {report.CHEMICAL && (
                    <span style={{ fontSize: "0.65rem", padding: "0.15rem 0.5rem", background: "rgba(99, 179, 237, 0.1)", color: "var(--accent-blue)", borderRadius: 4 }}>
                      📊 {report.CHEMICAL}
                    </span>
                  )}
                  {report.REGION && (
                    <span style={{ fontSize: "0.65rem", padding: "0.15rem 0.5rem", background: "rgba(72, 187, 120, 0.1)", color: "var(--accent-green)", borderRadius: 4 }}>
                      🌍 {report.REGION}
                    </span>
                  )}
                  {report.SOURCE && (
                    <span style={{ fontSize: "0.65rem", padding: "0.15rem 0.5rem", background: "rgba(128, 90, 213, 0.1)", color: "#805ad5", borderRadius: 4 }}>
                      📰 {report.SOURCE}
                    </span>
                  )}
                </div>
              </div>
              <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", whiteSpace: "nowrap" }}>
                {report.PUBLISHED_DATE}
              </div>
            </div>
          ))}
        </div>

        {/* ソースサイドバー */}
        <div>
          <h3 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: "0.5rem" }}>📰 データソース</h3>
          <p style={{ color: "var(--text-muted)", fontSize: "0.75rem", marginBottom: "1rem" }}>レポート提供元</p>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            {SOURCES.map((source) => (
              <div key={source} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.75rem 1rem", background: "var(--bg-card)", borderRadius: 8, border: "1px solid var(--border-subtle)" }}>
                <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>{source}</span>
                <span style={{ color: "var(--accent-green)" }}>✓</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
