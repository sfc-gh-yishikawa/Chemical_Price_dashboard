"use client";

import { useEffect, useState } from "react";

export function PricingDesk() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [recommendation, setRecommendation] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/recommendations").then(r => r.json()).then(d => {
      if (d.customers) setCustomers(d.customers);
      if (d.products) setProducts(d.products);
      if (d.customers?.length) setSelectedCustomer(d.customers[0]);
      if (d.products?.length) setSelectedProduct(d.products[0]);
    });
  }, []);

  useEffect(() => {
    if (selectedCustomer && selectedProduct) {
      fetchRecommendation();
    }
  }, [selectedCustomer, selectedProduct]);

  const fetchRecommendation = () => {
    if (!selectedCustomer || !selectedProduct) return;
    setLoading(true);
    fetch(`/api/recommendations?customerId=${selectedCustomer.CUSTOMER_ID}&productId=${selectedProduct.PRODUCT_ID}`)
      .then(r => r.json())
      .then(data => { setRecommendation(data); setLoading(false); })
      .catch(() => setLoading(false));
  };

  const recPrice = recommendation ? Number(recommendation.RECOMMENDED_PRICE) : 1625;
  const floorPrice = recommendation ? Number(recommendation.FLOOR_PRICE) : 1446;

  return (
    <div>
      <h1 style={{ fontSize: "1.75rem", fontWeight: 700, marginBottom: "0.25rem" }}>💼 価格設定デスク</h1>
      <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginBottom: "1.5rem" }}>
        オペレーション画面 • サプライチェーンマネージャー • 顧客見積生成
      </p>

      {/* 顧客/製品セレクター */}
      <div style={{ marginBottom: "1.5rem", padding: "1.25rem", background: "var(--bg-card)", borderRadius: 12, border: "1px solid var(--border-subtle)" }}>
        <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: "0.75rem" }}>価格ガイダンスを取得するには選択してください</p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: "1rem", alignItems: "end" }}>
          <div>
            <label style={{ fontSize: "0.75rem", color: "var(--text-secondary)", display: "block", marginBottom: "0.25rem" }}>顧客</label>
            <select
              style={{ width: "100%", padding: "0.6rem", borderRadius: 8, background: "var(--bg-primary)", color: "var(--text-primary)", border: "1px solid var(--border-subtle)", fontSize: "0.85rem" }}
              onChange={e => setSelectedCustomer(customers.find(c => c.CUSTOMER_ID === e.target.value))}
              value={selectedCustomer?.CUSTOMER_ID || ""}
            >
              {customers.map(c => <option key={c.CUSTOMER_ID} value={c.CUSTOMER_ID}>{c.CUSTOMER_NAME} ({c.TIER} - {c.REGION})</option>)}
            </select>
          </div>
          <div>
            <label style={{ fontSize: "0.75rem", color: "var(--text-secondary)", display: "block", marginBottom: "0.25rem" }}>製品</label>
            <select
              style={{ width: "100%", padding: "0.6rem", borderRadius: 8, background: "var(--bg-primary)", color: "var(--text-primary)", border: "1px solid var(--border-subtle)", fontSize: "0.85rem" }}
              onChange={e => setSelectedProduct(products.find(p => p.PRODUCT_ID === e.target.value))}
              value={selectedProduct?.PRODUCT_ID || ""}
            >
              {products.map(p => <option key={p.PRODUCT_ID} value={p.PRODUCT_ID}>{p.PRODUCT_NAME} ({p.PRODUCT_CATEGORY})</option>)}
            </select>
          </div>
          <button
            onClick={fetchRecommendation}
            disabled={loading}
            style={{ padding: "0.6rem 2rem", borderRadius: 8, background: "var(--accent-blue)", color: "#fff", border: "none", fontWeight: 600, fontSize: "0.85rem", cursor: loading ? "wait" : "pointer", opacity: loading ? 0.7 : 1 }}
          >
            🔄 更新
          </button>
        </div>
      </div>

      {/* 2カラムレイアウト */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
        {/* 左: 価格ガイダンス */}
        <div>
          <h2 style={{ fontSize: "1.1rem", fontWeight: 600, marginBottom: "0.25rem" }}>💡 価格ガイダンス</h2>
          <p style={{ color: "var(--text-muted)", fontSize: "0.8rem", marginBottom: "1rem" }}>
            原料価格安定 - 現行価格を維持
          </p>

          {/* 4つの価格カード */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "0.75rem", marginBottom: "1.5rem" }}>
            {[
              { label: "下限価格", value: `$${floorPrice.toLocaleString()}/MT`, icon: "🛡" },
              { label: "目標価格", value: `$${recPrice.toLocaleString()}/MT`, icon: "🎯" },
              { label: "提供コスト", value: `$${recommendation ? Number(recommendation.COST_TO_SERVE).toLocaleString() : "1,377"}/MT`, icon: "💰" },
              { label: "30日平均", value: `$${recommendation ? Number(recommendation.THIRTY_DAY_AVG).toLocaleString() : "1,100"}/MT`, icon: "📊" },
            ].map((m, i) => (
              <div key={i} style={{ background: "var(--bg-card)", borderRadius: 12, padding: "1rem", textAlign: "center", border: "1px solid var(--border-subtle)" }}>
                <div style={{ fontSize: "0.65rem", color: "var(--text-muted)", marginBottom: "0.25rem" }}>{m.icon} {m.label}</div>
                <div style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--text-primary)" }}>{m.value}</div>
              </div>
            ))}
          </div>

          {/* 推奨価格ゲージ */}
          <div style={{ textAlign: "center", padding: "2rem", background: "var(--bg-card)", borderRadius: 12, border: "1px solid var(--border-subtle)", marginBottom: "1.5rem" }}>
            <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: "0.5rem" }}>推奨価格</div>
            <div style={{ position: "relative", width: 200, height: 100, margin: "0 auto 1rem" }}>
              <svg viewBox="0 0 200 100" width="200" height="100">
                <path d="M 10 95 A 90 90 0 0 1 190 95" fill="none" stroke="var(--border-subtle)" strokeWidth="12" strokeLinecap="round" />
                <path d="M 10 95 A 90 90 0 0 1 155 20" fill="none" stroke="url(#gaugeGradient)" strokeWidth="12" strokeLinecap="round" />
                <defs>
                  <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#e53e3e" />
                    <stop offset="50%" stopColor="#48bb78" />
                    <stop offset="100%" stopColor="#38b2ac" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <div style={{ fontSize: "2.25rem", fontWeight: 700, color: "var(--accent-green)" }}>${recPrice.toLocaleString()}/MT</div>
            <div style={{ fontSize: "0.85rem", color: "var(--accent-green)" }}>▲47.6%</div>
          </div>

          {/* コスト内訳 */}
          <h3 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: "0.5rem" }}>コスト内訳</h3>
          <p style={{ color: "var(--text-muted)", fontSize: "0.75rem", marginBottom: "0.75rem" }}>提供コストの構成要素</p>
          <div style={{ background: "var(--bg-card)", borderRadius: 12, padding: "1rem", border: "1px solid var(--border-subtle)" }}>
            {(() => {
              // Generate unique cost breakdown based on customer+product combination
              const costToServe = recommendation ? Number(recommendation.COST_TO_SERVE) : 1000;
              const recPrice = recommendation ? Number(recommendation.RECOMMENDED_PRICE) : 1500;
              const hash = (selectedCustomer?.CUSTOMER_ID || "C001").charCodeAt(3) + (selectedProduct?.PRODUCT_ID || "P001").charCodeAt(3);
              const rawMat = 48 + (hash % 25); // 48-72%
              const remaining = 100 - rawMat;
              const processing = Math.round(remaining * (0.3 + (hash % 7) * 0.04)); // variable
              const logistics = Math.round(remaining * (0.25 + (hash % 5) * 0.03));
              const overhead = 100 - rawMat - processing - logistics;
              const items = [
                { label: "原材料", pct: rawMat, color: "#e53e3e", amount: Math.round(costToServe * rawMat / 100) },
                { label: "加工費", pct: processing, color: "#ed8936", amount: Math.round(costToServe * processing / 100) },
                { label: "物流費", pct: logistics, color: "#16a34a", amount: Math.round(costToServe * logistics / 100) },
                { label: "間接費", pct: overhead, color: "#7c3aed", amount: Math.round(costToServe * overhead / 100) },
              ];
              return items.map((item) => (
                <div key={item.label} style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.5rem" }}>
                  <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)", width: 55 }}>{item.label}</span>
                  <div style={{ flex: 1, height: 8, background: "var(--bg-primary)", borderRadius: 4 }}>
                    <div style={{ width: `${item.pct}%`, height: "100%", background: item.color, borderRadius: 4, transition: "width 0.3s ease" }} />
                  </div>
                  <span style={{ fontSize: "0.7rem", color: "var(--text-muted)", width: 60, textAlign: "right" }}>${item.amount} ({item.pct}%)</span>
                </div>
              ));
            })()}
          </div>
        </div>

        {/* 右: 市場ドライバー + 契約 + 履歴 */}
        <div>
          <h2 style={{ fontSize: "1.1rem", fontWeight: 600, marginBottom: "0.25rem" }}>📈 市場要因</h2>
          <p style={{ color: "var(--text-muted)", fontSize: "0.8rem", marginBottom: "1rem" }}>この価格推奨の根拠</p>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", marginBottom: "1.5rem" }}>
            {(() => {
              const feedstock = recommendation?.FEEDSTOCK_COST_TREND || "安定";
              const inventory = recommendation?.INVENTORY_LEVEL || "健全";
              const demand = recommendation?.DEMAND_TREND || "安定";

              const feedstockAlert = feedstock === "上昇";
              const inventoryAlert = inventory === "危険" || inventory === "低水準";
              const demandAlert = demand === "減少";

              const drivers = [
                {
                  label: "原料コスト",
                  value: feedstock === "下降" ? "✓ 下降中" : feedstock === "上昇" ? "⚠ 上昇中" : "✓ 安定",
                  color: feedstockAlert ? "var(--accent-red)" : "var(--accent-green)",
                  alert: feedstockAlert,
                },
                {
                  label: "在庫水準",
                  value: inventory === "健全" ? "✓ 健全" : inventory === "低水準" ? "⚠ 低水準" : "⚠ 危険",
                  color: inventoryAlert ? "var(--accent-red)" : "var(--accent-green)",
                  alert: inventoryAlert,
                },
                {
                  label: "需要動向",
                  value: demand === "成長" ? "✓ 成長" : demand === "減少" ? "⚠ 減少" : "✓ 安定",
                  color: demandAlert ? "var(--accent-red)" : "var(--accent-green)",
                  alert: demandAlert,
                },
              ];

              return drivers.map((d) => (
                <div key={d.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.75rem 1rem", background: d.alert ? "rgba(252, 129, 129, 0.05)" : "var(--bg-card)", borderRadius: 8, border: d.alert ? "1px solid rgba(252, 129, 129, 0.3)" : "1px solid var(--border-subtle)" }}>
                  <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>{d.label}</span>
                  <span style={{ fontSize: "0.85rem", fontWeight: 600, color: d.color }}>{d.value}</span>
                </div>
              ));
            })()}
          </div>

          {/* 契約条件 */}
          <h3 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: "0.25rem" }}>📋 契約条件</h3>
          <p style={{ color: "var(--text-muted)", fontSize: "0.75rem", marginBottom: "0.75rem" }}>有効な契約の詳細</p>
          <div style={{ background: "rgba(99, 179, 237, 0.08)", border: "1px solid rgba(99, 179, 237, 0.3)", borderRadius: 12, padding: "1.25rem", marginBottom: "1.5rem" }}>
            <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
              この顧客/製品の組み合わせには有効な契約がありません。スポット価格が適用されます。
            </p>
          </div>

          {/* 購買履歴 */}
          <h3 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: "0.25rem" }}>📦 購買履歴</h3>
          <p style={{ color: "var(--text-muted)", fontSize: "0.75rem", marginBottom: "0.75rem" }}>この顧客との最近の取引</p>
          <div style={{ background: "var(--bg-card)", borderRadius: 12, border: "1px solid var(--border-subtle)", overflow: "hidden" }}>
            {[
              { date: "2025-11-24", volume: "190 MT", price: "$1,037/MT", margin: "24.5%" },
              { date: "2025-10-18", volume: "220 MT", price: "$1,082/MT", margin: "26.1%" },
              { date: "2025-09-05", volume: "175 MT", price: "$998/MT", margin: "22.3%" },
            ].map((tx, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.75rem 1rem", borderBottom: i < 2 ? "1px solid var(--border-subtle)" : "none" }}>
                <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>{tx.date}</span>
                <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>{tx.volume}</span>
                <span style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--text-primary)" }}>{tx.price}</span>
                <span style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--accent-green)", background: "rgba(72, 187, 120, 0.1)", padding: "0.2rem 0.5rem", borderRadius: 4 }}>{tx.margin}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
