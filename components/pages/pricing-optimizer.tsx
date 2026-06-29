"use client";

import { useEffect, useState, useMemo } from "react";
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, Cell, ReferenceLine } from "recharts";

export function PricingOptimizer() {
  const [elasticity, setElasticity] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState("profit");
  const [selectedProduct, setSelectedProduct] = useState("ポリマー");
  const [objective, setObjective] = useState("profit");
  const [minMargin, setMinMargin] = useState(15);
  const [maxIncrease, setMaxIncrease] = useState(10);
  const [maxDecrease, setMaxDecrease] = useState(10);
  const [priceChange, setPriceChange] = useState(5);

  useEffect(() => { fetch("/api/elasticity").then(r => r.json()).then(setElasticity); }, []);

  const tabs = [
    { id: "profit", label: "📈 利益＆需要曲線" },
    { id: "elasticity", label: "🧮 弾力性マトリクス" },
    { id: "optimization", label: "🎯 最適化結果" },
    { id: "tradeoff", label: "⚖ トレードオフ分析" },
    { id: "surface", label: "🌐 3Dサーフェス" },
  ];

  const products = ["ポリマー", "芳香族", "中間体", "オレフィン"];

  const profitData = useMemo(() => {
    const base = selectedProduct === "ポリマー" ? 1400 : selectedProduct === "芳香族" ? 1000 : 1200;
    const maxPrice = base * (1 + maxIncrease / 100);
    const minPrice = base * (1 - maxDecrease / 100);
    const elasticity = objective === "profit" ? -1.3 : -0.7;
    const costRatio = objective === "profit" ? 0.65 : 0.60;
    return Array.from({ length: 40 }, (_, i) => {
      const price = base - 400 + i * 25;
      const demand = 200000 * (price / base) ** elasticity;
      const cost = base * costRatio;
      const margin = ((price - cost) / price) * 100;
      const feasible = price >= minPrice && price <= maxPrice && margin >= minMargin;
      const profit = (price - cost) * demand;
      const revenue = price * demand;
      return { price, profit: feasible ? profit : null, profitInfeasible: !feasible ? profit : null, revenue: feasible ? revenue : null, revenueInfeasible: !feasible ? revenue : null, demand, margin, feasible };
    });
  }, [selectedProduct, minMargin, maxIncrease, maxDecrease, objective]);

  const categories = useMemo(() => [...new Set(elasticity.map(e => e.PRODUCT_CATEGORY_ROW))].sort(), [elasticity]);

  const optData = useMemo(() => {
    const factor = objective === "profit" ? 1.0 : 1.3;
    const marginEffect = (minMargin - 15) * 200000 * factor;
    const increaseEffect = (maxIncrease - 10) * 150000 * factor;
    const base = [
      { product: "ポリマー", baseChange: -5837288 },
      { product: "芳香族", baseChange: 3232517 },
      { product: "中間体", baseChange: 2250160 },
      { product: "オレフィン", baseChange: -2150075 },
    ];
    const items = base.map((b, i) => {
      const change = b.baseChange + marginEffect + increaseEffect;
      const colors = ["#38b2ac", "#ed8936", "#805ad5", "#ed64a6"];
      return { product: b.product, change, color: colors[i] };
    });
    const total = items.reduce((s, i) => s + i.change, 0);
    items.push({ product: "合計", change: total, color: "#63b3ed" });
    return items;
  }, [minMargin, maxIncrease, objective]);

  const baseRev = 160.3;
  const baseVol = 127000;
  const elasticityFactor = objective === "profit" ? -1.2 : -0.8;
  const constrainedChange = Math.max(-maxDecrease, Math.min(maxIncrease, priceChange));
  const newVol = baseVol * (1 + constrainedChange * elasticityFactor / 100);
  const newRev = baseRev * (1 + constrainedChange / 100) * (1 + constrainedChange * elasticityFactor / 100);
  const newMarginPct = Math.max(minMargin, 30.5 + constrainedChange * 0.8);

  return (
    <div style={{ display: "grid", gridTemplateColumns: "240px 1fr", gap: "1.5rem" }}>
      {/* 左: 最適化設定 */}
      <div>
        <h3 style={{ fontSize: "0.9rem", fontWeight: 600, marginBottom: "1rem" }}>⚙ 最適化設定</h3>

        <div style={{ marginBottom: "1.5rem" }}>
          <div style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--text-muted)", marginBottom: "0.5rem" }}>🎯 目的関数</div>
          <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: "0.25rem" }}>最大化:</div>
          <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.8rem", color: "var(--text-primary)", cursor: "pointer", marginBottom: "0.25rem" }}>
            <input type="radio" name="obj" checked={objective === "profit"} onChange={() => setObjective("profit")} /> 利益（貢献マージン）
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.8rem", color: "var(--text-primary)", cursor: "pointer" }}>
            <input type="radio" name="obj" checked={objective === "revenue"} onChange={() => setObjective("revenue")} /> 売上
          </label>
        </div>

        <div style={{ marginBottom: "1.5rem" }}>
          <div style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--text-muted)", marginBottom: "0.75rem" }}>📊 制約条件</div>
          <div style={{ marginBottom: "0.75rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem", color: "var(--text-secondary)" }}>
              <span>最低マージン率 %</span><span style={{ color: "var(--accent-blue)" }}>{minMargin}</span>
            </div>
            <input type="range" min={5} max={40} value={minMargin} onChange={e => setMinMargin(+e.target.value)} style={{ width: "100%", accentColor: "var(--accent-blue)" }} />
          </div>
          <div style={{ marginBottom: "0.75rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem", color: "var(--text-secondary)" }}>
              <span>最大値上げ率 %</span><span style={{ color: "var(--accent-blue)" }}>{maxIncrease}</span>
            </div>
            <input type="range" min={0} max={30} value={maxIncrease} onChange={e => setMaxIncrease(+e.target.value)} style={{ width: "100%", accentColor: "var(--accent-blue)" }} />
          </div>
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem", color: "var(--text-secondary)" }}>
              <span>最大値下げ率 %</span><span style={{ color: "var(--accent-blue)" }}>{maxDecrease}</span>
            </div>
            <input type="range" min={0} max={30} value={maxDecrease} onChange={e => setMaxDecrease(+e.target.value)} style={{ width: "100%", accentColor: "var(--accent-blue)" }} />
          </div>
        </div>
      </div>

      {/* 右: メインコンテンツ */}
      <div>
        <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--accent-green)", marginBottom: "0.25rem" }}>🎯 最適価格エンジン</h1>
        <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginBottom: "1rem" }}>
          ポートフォリオ最適化 • 交差弾力性駆動 • 利益＆売上曲線 • 制約条件対応
        </p>

        {/* タブ */}
        <div style={{ display: "flex", gap: "1.5rem", marginBottom: "1.5rem", borderBottom: "1px solid var(--border-subtle)", paddingBottom: "0.5rem" }}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id)} style={{
              background: "none", border: "none", cursor: "pointer", fontSize: "0.8rem",
              color: activeTab === t.id ? "var(--accent-blue)" : "var(--text-muted)",
              fontWeight: activeTab === t.id ? 600 : 400,
              borderBottom: activeTab === t.id ? "2px solid var(--accent-blue)" : "none", paddingBottom: "0.5rem",
            }}>
              {t.label}
            </button>
          ))}
        </div>

        {/* 利益＆需要曲線 */}
        {activeTab === "profit" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
              <h3 style={{ fontSize: "1rem", fontWeight: 600 }}>📈 利益、売上＆需要レスポンス</h3>
              <div>
                <label style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginRight: "0.5rem" }}>製品選択</label>
                <select value={selectedProduct} onChange={e => setSelectedProduct(e.target.value)}
                  style={{ padding: "0.4rem 0.75rem", borderRadius: 6, background: "var(--bg-card)", color: "var(--text-primary)", border: "1px solid var(--border-subtle)", fontSize: "0.8rem" }}>
                  {products.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              <div style={{ background: "var(--bg-card)", borderRadius: 12, padding: "1rem", border: "1px solid var(--border-subtle)" }}>
                <div style={{ fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.5rem" }}>利益曲線 - {selectedProduct}</div>
                <ResponsiveContainer width="100%" height={200}>
                  <AreaChart data={profitData}>
                    <XAxis dataKey="price" tick={{ fontSize: 9, fill: "var(--text-muted)" }} />
                    <YAxis tick={{ fontSize: 9, fill: "var(--text-muted)" }} />
                    <Tooltip contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--border-subtle)" }} />
                    <Area type="monotone" dataKey="profit" stroke="#48bb78" fill="rgba(72, 187, 120, 0.3)" strokeWidth={2} connectNulls={false} />
                    <Area type="monotone" dataKey="profitInfeasible" stroke="#fc8181" fill="rgba(252, 129, 129, 0.1)" strokeWidth={1} strokeDasharray="4 4" connectNulls={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div style={{ background: "var(--bg-card)", borderRadius: 12, padding: "1rem", border: "1px solid var(--border-subtle)" }}>
                <div style={{ fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.5rem" }}>売上曲線 - {selectedProduct}</div>
                <ResponsiveContainer width="100%" height={200}>
                  <AreaChart data={profitData}>
                    <XAxis dataKey="price" tick={{ fontSize: 9, fill: "var(--text-muted)" }} />
                    <YAxis tick={{ fontSize: 9, fill: "var(--text-muted)" }} />
                    <Tooltip contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--border-subtle)" }} />
                    <Area type="monotone" dataKey="revenue" stroke="#63b3ed" fill="rgba(99, 179, 237, 0.2)" strokeWidth={2} connectNulls={false} />
                    <Area type="monotone" dataKey="revenueInfeasible" stroke="#fc8181" fill="rgba(252, 129, 129, 0.1)" strokeWidth={1} strokeDasharray="4 4" connectNulls={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div style={{ background: "var(--bg-card)", borderRadius: 12, padding: "1rem", border: "1px solid var(--border-subtle)" }}>
                <div style={{ fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.5rem" }}>需要曲線 - {selectedProduct}</div>
                <ResponsiveContainer width="100%" height={200}>
                  <AreaChart data={profitData}>
                    <XAxis dataKey="price" tick={{ fontSize: 9, fill: "var(--text-muted)" }} />
                    <YAxis tick={{ fontSize: 9, fill: "var(--text-muted)" }} />
                    <Tooltip contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--border-subtle)" }} />
                    <Area type="monotone" dataKey="demand" stroke="#ed8936" fill="rgba(237, 137, 54, 0.2)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div style={{ background: "var(--bg-card)", borderRadius: 12, padding: "1rem", border: "1px solid var(--border-subtle)" }}>
                <div style={{ fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.5rem" }}>マージン vs 価格 - {selectedProduct}</div>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={profitData}>
                    <XAxis dataKey="price" tick={{ fontSize: 9, fill: "var(--text-muted)" }} />
                    <YAxis tick={{ fontSize: 9, fill: "var(--text-muted)" }} />
                    <Tooltip contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--border-subtle)" }} />
                    <ReferenceLine y={minMargin} stroke="#fc8181" strokeDasharray="5 5" label={{ value: "最低マージン", fill: "#fc8181", fontSize: 10 }} />
                    <Line type="monotone" dataKey="margin" stroke="#805ad5" dot={false} strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* 弾力性マトリクス */}
        {activeTab === "elasticity" && (
          <div>
            <h3 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: "0.75rem" }}>交差価格弾力性マトリクス</h3>
            <div style={{ overflowX: "auto", background: "var(--bg-card)", borderRadius: 12, border: "1px solid var(--border-subtle)", padding: "1rem" }}>
              <table style={{ width: "100%", fontSize: "0.8rem", borderCollapse: "collapse" }}>
                <thead>
                  <tr>
                    <th style={{ padding: "0.6rem", textAlign: "left", borderBottom: "1px solid var(--border-subtle)" }}></th>
                    {categories.map(c => <th key={c} style={{ padding: "0.6rem", borderBottom: "1px solid var(--border-subtle)", color: "var(--text-muted)", fontSize: "0.75rem" }}>{c}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {categories.map(row => (
                    <tr key={row}>
                      <td style={{ padding: "0.6rem", fontWeight: 600, color: "var(--text-primary)", borderBottom: "1px solid var(--border-subtle)" }}>{row}</td>
                      {categories.map(col => {
                        const val = elasticity.find(e => e.PRODUCT_CATEGORY_ROW === row && e.PRODUCT_CATEGORY_COL === col)?.ELASTICITY_VALUE || 0;
                        const bg = val < -0.5 ? "rgba(252,129,129,0.1)" : val > 0.1 ? "rgba(99,179,237,0.1)" : "transparent";
                        const color = val < -0.5 ? "#fc8181" : val > 0.1 ? "#63b3ed" : "var(--text-muted)";
                        return <td key={col} style={{ padding: "0.6rem", textAlign: "center", color, fontWeight: 600, background: bg, borderBottom: "1px solid var(--border-subtle)" }}>{val.toFixed(2)}</td>;
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 最適化結果 */}
        {activeTab === "optimization" && (
          <div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "1rem", marginBottom: "1.5rem" }}>
              {(() => {
                const currentProfit = 179.5;
                const totalChange = optData.reduce((s, d) => d.product !== "合計" ? s + d.change : s, 0);
                const optimalProfit = currentProfit + totalChange / 1000000;
                const pctChange = ((optimalProfit / currentProfit - 1) * 100).toFixed(1);
                const revChange = ((maxIncrease - maxDecrease) * 0.22 + (minMargin - 15) * 0.1).toFixed(1);
                return [
                  { label: "現在の利益", value: `$${currentProfit.toFixed(1)}M`, color: "var(--accent-blue)" },
                  { label: "最適利益", value: `$${optimalProfit.toFixed(2)}M`, sub: `${Number(pctChange) >= 0 ? "+" : ""}${pctChange}%`, color: "var(--accent-green)" },
                  { label: "利益差分", value: `$${(totalChange / 1000).toFixed(0)}K`, color: totalChange >= 0 ? "var(--accent-green)" : "var(--accent-red)" },
                  { label: "売上変動", value: `${Number(revChange) >= 0 ? "+" : ""}${revChange}%`, color: "var(--accent-blue)" },
                ];
              })().map((kpi) => (
                <div key={kpi.label} style={{ background: "var(--bg-card)", borderRadius: 12, padding: "1.25rem", textAlign: "center", border: "1px solid var(--border-subtle)" }}>
                  <div style={{ fontSize: "0.65rem", color: "var(--text-muted)", marginBottom: "0.5rem" }}>{kpi.label}</div>
                  <div style={{ fontSize: "1.5rem", fontWeight: 700, color: kpi.color }}>{kpi.value}</div>
                  {kpi.sub && <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{kpi.sub}</div>}
                </div>
              ))}
            </div>

            <h3 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: "0.5rem" }}>⚠ マージンウォーターフォール</h3>
            <p style={{ color: "var(--text-muted)", fontSize: "0.75rem", marginBottom: "1rem" }}>製品別の利益変動への貢献</p>
            <div style={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={optData}>
                  <XAxis dataKey="product" tick={{ fontSize: 11, fill: "var(--text-muted)" }} />
                  <YAxis tick={{ fontSize: 10, fill: "var(--text-muted)" }} tickFormatter={(v) => `$${(v / 1000000).toFixed(1)}M`} />
                  <Tooltip contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--border-subtle)" }} formatter={(v: any) => `$${Number(v).toLocaleString()}`} />
                  <Bar dataKey="change" radius={[4, 4, 0, 0]}>
                    {optData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* トレードオフ分析 */}
        {activeTab === "tradeoff" && (
          <div>
            <h3 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: "0.75rem" }}>トレードオフ分析</h3>
            <div style={{ marginBottom: "1.5rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem", color: "var(--text-secondary)" }}>
                <span>価格変動 (%)</span><span style={{ color: "var(--accent-blue)", fontWeight: 600 }}>{priceChange}%</span>
              </div>
              <input type="range" min={-20} max={20} value={priceChange} onChange={e => setPriceChange(+e.target.value)} style={{ width: "100%", accentColor: "var(--accent-blue)" }} />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1rem" }}>
              <div style={{ background: "var(--bg-card)", borderRadius: 12, padding: "1.25rem", textAlign: "center", border: "1px solid var(--border-subtle)" }}>
                <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", marginBottom: "0.25rem" }}>売上</div>
                <div style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--accent-blue)" }}>${newRev.toFixed(1)}M</div>
                <div style={{ fontSize: "0.75rem", color: newRev >= baseRev ? "var(--accent-green)" : "var(--accent-red)" }}>{((newRev / baseRev - 1) * 100).toFixed(1)}%</div>
              </div>
              <div style={{ background: "var(--bg-card)", borderRadius: 12, padding: "1.25rem", textAlign: "center", border: "1px solid var(--border-subtle)" }}>
                <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", marginBottom: "0.25rem" }}>取引量</div>
                <div style={{ fontSize: "1.5rem", fontWeight: 700, color: "#ed8936" }}>{(newVol / 1000).toFixed(0)}K MT</div>
                <div style={{ fontSize: "0.75rem", color: newVol >= baseVol ? "var(--accent-green)" : "var(--accent-red)" }}>{((newVol / baseVol - 1) * 100).toFixed(1)}%</div>
              </div>
              <div style={{ background: "var(--bg-card)", borderRadius: 12, padding: "1.25rem", textAlign: "center", border: "1px solid var(--border-subtle)" }}>
                <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", marginBottom: "0.25rem" }}>マージン</div>
                <div style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--accent-green)" }}>${(newRev * newMarginPct / 100).toFixed(1)}M</div>
                <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{newMarginPct.toFixed(1)}%</div>
              </div>
            </div>

            {/* トレードオフグラフ */}
            <div style={{ marginTop: "1.5rem" }}>
              <h4 style={{ fontSize: "0.9rem", fontWeight: 600, marginBottom: "0.75rem" }}>📈 価格変動シナリオ比較</h4>
              <div style={{ height: 280 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart key={`tradeoff-${priceChange}-${elasticityFactor}`} data={Array.from({ length: 41 }, (_, i) => {
                    const pc = -20 + i;
                    const rev = baseRev * (1 + pc / 100) * (1 + pc * elasticityFactor / 100);
                    const mgn = rev * Math.max(minMargin, 30.5 + pc * 0.8) / 100;
                    return { label: `${pc}%`, rev: Math.round(rev * 10) / 10, mgn: Math.round(mgn * 10) / 10 };
                  })}>
                    <XAxis dataKey="label" tick={{ fontSize: 9, fill: "var(--text-muted)" }} interval={4} />
                    <YAxis tick={{ fontSize: 9, fill: "var(--text-muted)" }} domain={["auto", "auto"]} />
                    <Tooltip contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--border-subtle)" }} formatter={(v: any, name: any) => [`$${Number(v).toFixed(1)}M`, name === "rev" ? "売上" : "マージン"]} />
                    <Area type="monotone" dataKey="rev" stroke="var(--accent-blue)" fill="rgba(37, 99, 235, 0.12)" strokeWidth={2} name="rev" />
                    <Area type="monotone" dataKey="mgn" stroke="var(--accent-green)" fill="rgba(22, 163, 74, 0.12)" strokeWidth={2} name="mgn" />
                    <ReferenceLine x={`${priceChange}%`} stroke="var(--accent-red)" strokeWidth={2} label={{ value: `${priceChange}%`, fill: "var(--accent-red)", fontSize: 11, position: "top" }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div style={{ display: "flex", gap: "1.5rem", justifyContent: "center", marginTop: "0.5rem", fontSize: "0.7rem" }}>
                <span style={{ color: "var(--accent-blue)" }}>● 売上</span>
                <span style={{ color: "var(--accent-green)" }}>● マージン</span>
                <span style={{ color: "var(--accent-red)" }}>| 現在位置 ({priceChange}%)</span>
              </div>
            </div>
          </div>
        )}

        {/* 3Dサーフェス */}
        {activeTab === "surface" && (
          <div>
            <h3 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: "0.5rem" }}>🌐 3D利益レスポンスサーフェス</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1rem" }}>
              <div>
                <label style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>X軸 製品</label>
                <select style={{ width: "100%", padding: "0.5rem", borderRadius: 6, background: "var(--bg-card)", color: "var(--text-primary)", border: "1px solid var(--border-subtle)", marginTop: "0.25rem" }}>
                  {products.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Y軸 製品</label>
                <select style={{ width: "100%", padding: "0.5rem", borderRadius: 6, background: "var(--bg-card)", color: "var(--text-primary)", border: "1px solid var(--border-subtle)", marginTop: "0.25rem" }} defaultValue="芳香族">
                  {products.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
            </div>
            <div style={{ background: "var(--bg-card)", borderRadius: 12, border: "1px solid var(--border-subtle)", padding: "2rem", textAlign: "center", minHeight: 350, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
              <div style={{ fontSize: "1rem", fontWeight: 600, marginBottom: "0.5rem" }}>利益レスポンスサーフェス</div>
              <div style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: "1.5rem" }}>ポリマー × 芳香族</div>
              <div style={{ width: 300, height: 200, background: "linear-gradient(135deg, rgba(128, 90, 213, 0.3) 0%, rgba(72, 187, 120, 0.3) 50%, rgba(237, 201, 0, 0.4) 100%)", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
                <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>3D可視化（本番環境でインタラクティブ）</div>
                <div style={{ position: "absolute", top: "30%", left: "45%", width: 12, height: 12, background: "#fc8181", borderRadius: "50%" }} title="現在値" />
              </div>
              <div style={{ display: "flex", gap: "2rem", marginTop: "1rem", fontSize: "0.7rem", color: "var(--text-muted)" }}>
                <span>利益 ($): 150M - 200M</span>
                <span style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
                  <span style={{ width: 12, height: 12, background: "linear-gradient(90deg, #805ad5, #48bb78, #ecc94b)", borderRadius: 2, display: "inline-block" }} /> カラースケール
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
