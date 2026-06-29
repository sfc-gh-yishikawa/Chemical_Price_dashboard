"use client";

import { useState, useEffect } from "react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine, Cell } from "recharts";

const lagData = [
  { lag: "0週", correlation: 0.45 },
  { lag: "1週", correlation: 0.62 },
  { lag: "2週", correlation: 0.75 },
  { lag: "3週", correlation: 0.90 },
  { lag: "4週", correlation: 0.82 },
  { lag: "5週", correlation: 0.74 },
  { lag: "6週", correlation: 0.68 },
  { lag: "7週", correlation: 0.60 },
  { lag: "8週", correlation: 0.55 },
  { lag: "9週", correlation: 0.42 },
];

const featureData = [
  { feature: "原油価格", importance: 0.35, color: "#38b2ac" },
  { feature: "過去の需要", importance: 0.25, color: "#805ad5" },
  { feature: "製造業PMI", importance: 0.15, color: "#48bb78" },
  { feature: "競合指数", importance: 0.12, color: "#ed8936" },
  { feature: "季節性", importance: 0.08, color: "#e53e3e" },
  { feature: "GDP成長率", importance: 0.05, color: "#d53f8c" },
];

const elasticityData = [
  { product: "エチレン", elasticity: -0.80, color: "#38b2ac" },
  { product: "ポリプロピレン", elasticity: -1.20, color: "#805ad5" },
  { product: "HDPE", elasticity: -0.60, color: "#48bb78" },
  { product: "ベンゼン", elasticity: -1.50, color: "#ed8936" },
  { product: "MEG", elasticity: -0.90, color: "#63b3ed" },
];

export function DataScience() {
  const [forecastData, setForecastData] = useState<any[]>([]);
  const [feedstockChange, setFeedstockChange] = useState(10);
  const [passThrough, setPassThrough] = useState(80);

  useEffect(() => {
    fetch("/api/forecast")
      .then((r) => r.json())
      .then((d) => setForecastData(Array.isArray(d) ? d : d.data || []))
      .catch(() => {});
  }, []);

  const priceChange = (feedstockChange * passThrough) / 100;
  const volumeImpact = -(priceChange * 0.8);
  const newMargin = 13.8 + (passThrough - 80) * 0.1;

  return (
    <div>
      <h1 style={{ fontSize: "1.75rem", fontWeight: 700, marginBottom: "0.25rem" }}>
        🧪 データサイエンスワークベンチ
      </h1>
      <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginBottom: "1.5rem" }}>
        テクニカル画面 • 価格アナリスト • モデル検証＆隠れたインサイト
      </p>

      {/* モデルパフォーマンスKPI */}
      <h2 style={{ fontSize: "1.1rem", fontWeight: 600, marginBottom: "0.75rem" }}>📊 モデルパフォーマンス</h2>
      <p style={{ color: "var(--text-muted)", fontSize: "0.8rem", marginBottom: "1rem" }}>需要予測精度メトリクス</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "1rem", marginBottom: "2rem" }}>
        {[
          { label: "モデルMAPE", value: "8.5%", icon: "🎯" },
          { label: "平均信頼度", value: "87%", icon: "✓" },
          { label: "予測生成数", value: "1,250", icon: "📋" },
          { label: "対象製品数", value: "20", icon: "✏" },
        ].map((kpi) => (
          <div key={kpi.label} style={{ background: "var(--bg-card)", borderRadius: 12, padding: "1.25rem", textAlign: "center", border: "1px solid var(--border-subtle)" }}>
            <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", marginBottom: "0.5rem" }}>{kpi.icon} {kpi.label}</div>
            <div style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--text-primary)" }}>{kpi.value}</div>
          </div>
        ))}
      </div>

      {/* 隠れた発見 */}
      <div style={{ background: "rgba(99, 179, 237, 0.05)", border: "1px solid var(--accent-blue)", borderRadius: 12, padding: "1.5rem", marginBottom: "2rem" }}>
        <h3 style={{ fontSize: "1.1rem", fontWeight: 600, marginBottom: "0.75rem" }}>🔍 隠れた発見: ラグ相関分析</h3>
        <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: "0.5rem" }}>
          <b>表面的には:</b> 需要はランダムまたは季節的に見える。
        </p>
        <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: "0.75rem" }}>
          <b>実態:</b> <i>アジア太平洋</i>の<i>ポリプロピレン</i>需要は、ブレント原油価格と<b>3週間のラグ</b>で<b>90%の相関</b>がある。
        </p>
        <p style={{ fontSize: "0.85rem", color: "var(--accent-green)" }}>
          💰 ビジネスインパクト: 価格急騰時の在庫切れを防止し、四半期あたり$2Mの追加マージンを確保。
        </p>
      </div>

      {/* ラグ相関チャート + KPI */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1rem", marginBottom: "1.5rem" }}>
        {[
          { label: "最適ラグ", value: "3週間" },
          { label: "相関係数", value: "90%" },
          { label: "在庫リードタイム", value: "21日" },
        ].map((kpi) => (
          <div key={kpi.label} style={{ background: "var(--bg-card)", borderRadius: 12, padding: "1rem", textAlign: "center", border: "1px solid var(--border-subtle)" }}>
            <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", marginBottom: "0.25rem" }}>{kpi.label}</div>
            <div style={{ fontSize: "1.4rem", fontWeight: 700, color: "var(--text-primary)" }}>{kpi.value}</div>
          </div>
        ))}
      </div>

      <h3 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: "0.25rem" }}>📊 需要-原油価格ラグ相関</h3>
      <p style={{ color: "var(--text-muted)", fontSize: "0.75rem", marginBottom: "1rem" }}>異なるタイムラグでの相関係数</p>
      <div style={{ height: 250, marginBottom: "2rem" }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={lagData}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
            <XAxis dataKey="lag" stroke="var(--text-muted)" fontSize={11} />
            <YAxis stroke="var(--text-muted)" fontSize={11} domain={[0, 1]} />
            <Tooltip contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--border-subtle)" }} />
            <ReferenceLine y={0.7} stroke="#ed8936" strokeDasharray="5 5" label={{ value: "有意 (r > 0.7)", fill: "#ed8936", fontSize: 10 }} />
            <Line type="monotone" dataKey="correlation" stroke="var(--accent-blue)" strokeWidth={2} dot={{ fill: "var(--accent-blue)", r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* 実績 vs 予測 + 特徴量重要度 */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem", marginBottom: "2rem" }}>
        <div>
          <h3 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: "0.25rem" }}>📈 実績 vs 予測ボリューム</h3>
          <p style={{ color: "var(--text-muted)", fontSize: "0.75rem", marginBottom: "1rem" }}>予測精度の検証</p>
          <div style={{ height: 250 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={forecastData.slice(0, 12)}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                <XAxis dataKey="FORECAST_DATE" stroke="var(--text-muted)" fontSize={10} tickFormatter={(v) => v ? v.substring(5, 10) : ""} />
                <YAxis stroke="var(--text-muted)" fontSize={10} />
                <Tooltip contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--border-subtle)" }} formatter={(v: any) => Number(v).toLocaleString()} />
                <Bar dataKey="ACTUAL" fill="var(--accent-green)" radius={[2, 2, 0, 0]} name="実績" />
                <Bar dataKey="PREDICTED" fill="var(--accent-blue)" radius={[2, 2, 0, 0]} name="予測" />
                <Legend wrapperStyle={{ fontSize: "0.7rem" }} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div>
          <h3 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: "0.25rem" }}>🔑 特徴量重要度</h3>
          <p style={{ color: "var(--text-muted)", fontSize: "0.75rem", marginBottom: "1rem" }}>需要予測の主要ドライバー</p>
          <div style={{ height: 250 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={featureData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                <XAxis type="number" stroke="var(--text-muted)" fontSize={10} domain={[0, 0.4]} />
                <YAxis type="category" dataKey="feature" stroke="var(--text-muted)" fontSize={10} width={120} />
                <Tooltip contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--border-subtle)" }} formatter={(v: any) => `${(Number(v) * 100).toFixed(0)}%`} />
                <Bar dataKey="importance" radius={[0, 4, 4, 0]}>
                  {featureData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* What-Ifシミュレーター + 価格弾力性 */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
        <div>
          <h3 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: "0.25rem" }}>🖥 What-If シミュレーター</h3>
          <p style={{ color: "var(--text-muted)", fontSize: "0.75rem", marginBottom: "1rem" }}>原料価格変動のインパクトをシミュレーション</p>

          <div style={{ marginBottom: "1rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: "0.25rem" }}>
              <span>原料価格変動 (%)</span>
              <span style={{ color: "var(--accent-blue)" }}>{feedstockChange}</span>
            </div>
            <input type="range" min={-20} max={30} value={feedstockChange} onChange={(e) => setFeedstockChange(Number(e.target.value))}
              style={{ width: "100%", accentColor: "var(--accent-blue)" }} />
          </div>

          <div style={{ marginBottom: "1.5rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: "0.25rem" }}>
              <span>コスト転嫁率 (%)</span>
              <span style={{ color: "var(--accent-blue)" }}>{passThrough}</span>
            </div>
            <input type="range" min={0} max={100} value={passThrough} onChange={(e) => setPassThrough(Number(e.target.value))}
              style={{ width: "100%", accentColor: "var(--accent-blue)" }} />
          </div>

          <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-subtle)", borderRadius: 12, padding: "1.25rem" }}>
            <h4 style={{ fontSize: "0.95rem", fontWeight: 600, marginBottom: "0.75rem" }}>インパクト分析</h4>
            <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)", lineHeight: 2 }}>
              <div>価格変動: <b style={{ color: priceChange >= 0 ? "var(--accent-green)" : "var(--accent-red)" }}>+{priceChange.toFixed(1)}%</b></div>
              <div>販売量への影響: <b style={{ color: "var(--accent-red)" }}>{volumeImpact.toFixed(1)}%</b></div>
              <div>新マージン: <b style={{ color: "var(--text-primary)" }}>{newMargin.toFixed(1)}%</b></div>
            </div>
          </div>
        </div>

        <div>
          <h3 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: "0.25rem" }}>📊 価格弾力性分析</h3>
          <p style={{ color: "var(--text-muted)", fontSize: "0.75rem", marginBottom: "1rem" }}>価格変動に対する需要の反応</p>
          <div style={{ height: 250 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={elasticityData}>
                <defs>
                  {elasticityData.map((entry, i) => (
                    <linearGradient key={i} id={`elastGrad${i}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={entry.color} stopOpacity={1} />
                      <stop offset="100%" stopColor={entry.color} stopOpacity={0.4} />
                    </linearGradient>
                  ))}
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                <XAxis dataKey="product" stroke="var(--text-muted)" fontSize={10} />
                <YAxis stroke="var(--text-muted)" fontSize={10} domain={[-2, 0]} />
                <Tooltip contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--border-subtle)" }} />
                <ReferenceLine y={-1} stroke="#ed8936" strokeDasharray="5 5" label={{ value: "単位弾力性", fill: "#ed8936", fontSize: 10, position: "right" }} />
                <Bar dataKey="elasticity" radius={[4, 4, 0, 0]}>
                  {elasticityData.map((entry, index) => (
                    <Cell key={index} fill={`url(#elastGrad${index})`} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div style={{ display: "flex", gap: "1rem", marginTop: "0.75rem", fontSize: "0.7rem", flexWrap: "wrap" }}>
            {elasticityData.map(d => (
              <span key={d.product} style={{ color: d.color }}>● {d.product}: {d.elasticity.toFixed(2)}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
