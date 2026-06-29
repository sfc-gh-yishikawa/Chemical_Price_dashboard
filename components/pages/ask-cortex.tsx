"use client";

import { useState, useEffect, useRef } from "react";

const SAMPLE_QUESTIONS = [
  "アジア太平洋の売上合計は？",
  "ベンゼンのマージン率はどのくらい？",
  "顧客ごとの取引数ランキング上位10",
  "オレフィンカテゴリの製品一覧と平均販売価格",
  "原料トレンドが上昇中の推奨価格データ",
  "ポリプロピレン ホモポリマーの取引データを5件表示",
];

const AVAILABLE_DATA = [
  { icon: "💰", title: "マージン", desc: "粗利益、マージン率、製品/地域/顧客別" },
  { icon: "📈", title: "市場価格", desc: "原料指数、価格トレンド、ボラティリティ" },
  { icon: "📦", title: "在庫", desc: "在庫水準、供給日数、在庫健全性" },
  { icon: "🎯", title: "価格設定", desc: "価格ガイダンス、提供コスト、推奨価格" },
  { icon: "📄", title: "市場レポート", desc: "化学品別、地域別の市場インテリジェンス" },
  { icon: "📊", title: "需要予測", desc: "実績vs予測、信頼度、製品別予測" },
];

export function AskCortex() {
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState<{ role: string; content: string; data?: any; sql?: string; model?: string; answer?: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState("mistral-large2");
  const [models, setModels] = useState<string[]>([]);
  const [composing, setComposing] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/cortex").then(r => r.json()).then(d => {
      if (d.models) setModels(d.models);
    }).catch(() => {});
  }, []);

  const ask = async (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    setQuery("");
    setMessages(prev => [...prev, { role: "user", content: trimmed }]);
    setLoading(true);
    setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    try {
      const res = await fetch("/api/cortex", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q, model: selectedModel }),
      });
      const data = await res.json();
      if (data.error && !data.data) {
        setMessages(prev => [...prev, { role: "cortex", content: `エラー: ${data.error}`, model: selectedModel }]);
      } else if (data.answer && !data.sql) {
        setMessages(prev => [...prev, { role: "cortex", content: data.answer, model: data.model }]);
      } else {
        const note = data.error ? `\n⚠ ${data.error}` : "";
        setMessages(prev => [...prev, { role: "cortex", content: `${data.data?.length || 0}件の結果:${note}`, data: data.data, sql: data.sql, model: data.model }]);
      }
    } catch (e) {
      setMessages(prev => [...prev, { role: "cortex", content: `接続エラー: ${String(e)}`, model: selectedModel }]);
    }
    setLoading(false);
    setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
  };

  return (
    <div>
      <h1 style={{ fontSize: "1.75rem", fontWeight: 700, marginBottom: "0.25rem" }}>🤖 Ask Cortex</h1>
      <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginBottom: "1.5rem" }}>
        Snowflake Cortex LLM による自然言語SQL生成＆分析
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "1.5rem" }}>
        {/* チャットエリア */}
        <div>
          {/* モデル選択 */}
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1rem", padding: "0.75rem 1rem", background: "var(--bg-card)", borderRadius: 10, border: "1px solid var(--border-subtle)" }}>
            <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", whiteSpace: "nowrap" }}>🧠 モデル:</span>
            <select
              value={selectedModel}
              onChange={e => setSelectedModel(e.target.value)}
              style={{ flex: 1, padding: "0.4rem 0.75rem", borderRadius: 6, background: "var(--bg-primary)", color: "var(--text-primary)", border: "1px solid var(--border-subtle)", fontSize: "0.8rem" }}
            >
              {models.map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          {/* メッセージ */}
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", marginBottom: "1rem", minHeight: 300, maxHeight: 500, overflowY: "auto" }}>
            {messages.length === 0 && (
              <div style={{ textAlign: "center", padding: "3rem 1rem", color: "var(--text-muted)" }}>
                <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>🤖</div>
                <div style={{ fontSize: "0.85rem" }}>日本語で自由に質問してください</div>
                <div style={{ fontSize: "0.75rem", marginTop: "0.25rem" }}>テーブルデータについてSQLを自動生成して実行します</div>
              </div>
            )}
            {messages.map((msg, i) => (
              <div key={i}>
                {msg.role === "user" ? (
                  <div style={{ background: "rgba(99, 179, 237, 0.1)", border: "1px solid rgba(99, 179, 237, 0.3)", borderRadius: 12, padding: "1rem" }}>
                    <div style={{ fontSize: "0.7rem", fontWeight: 600, color: "var(--accent-blue)", marginBottom: "0.25rem" }}>あなた</div>
                    <div style={{ fontSize: "0.85rem", color: "var(--text-primary)" }}>{msg.content}</div>
                  </div>
                ) : (
                  <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-subtle)", borderRadius: 12, padding: "1rem" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.25rem" }}>
                      <span style={{ fontSize: "0.7rem", fontWeight: 600, color: "var(--accent-green)" }}>🤖 Cortex</span>
                      {msg.model && <span style={{ fontSize: "0.6rem", color: "var(--text-muted)", background: "var(--bg-primary)", padding: "0.1rem 0.4rem", borderRadius: 4 }}>{msg.model}</span>}
                    </div>
                    <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: "0.75rem" }}>{msg.content}</div>
                    {msg.data && msg.data.length > 0 && (
                      <div style={{ overflowX: "auto" }}>
                        <table style={{ width: "100%", fontSize: "0.75rem", borderCollapse: "collapse" }}>
                          <thead>
                            <tr>
                              {Object.keys(msg.data[0]).map(k => (
                                <th key={k} style={{ padding: "0.5rem", textAlign: "left", borderBottom: "1px solid var(--border-subtle)", color: "var(--text-muted)", fontWeight: 600 }}>{k}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {msg.data.slice(0, 20).map((row: any, j: number) => (
                              <tr key={j}>
                                {Object.values(row).map((v: any, k: number) => (
                                  <td key={k} style={{ padding: "0.5rem", borderBottom: "1px solid var(--border-subtle)", color: "var(--text-primary)" }}>{typeof v === "number" ? v.toLocaleString() : String(v ?? "")}</td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        {msg.data.length > 20 && <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", marginTop: "0.5rem" }}>...他 {msg.data.length - 20} 行</div>}
                      </div>
                    )}
                    {msg.sql && (
                      <details style={{ marginTop: "0.75rem" }}>
                        <summary style={{ fontSize: "0.7rem", color: "var(--text-muted)", cursor: "pointer" }}>生成されたSQL</summary>
                        <div style={{ marginTop: "0.5rem", padding: "0.75rem", background: "var(--bg-primary)", borderRadius: 8 }}>
                          <code style={{ fontSize: "0.65rem", color: "var(--accent-blue)", wordBreak: "break-all", whiteSpace: "pre-wrap" }}>{msg.sql}</code>
                        </div>
                      </details>
                    )}
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div style={{ background: "var(--bg-card)", borderRadius: 12, padding: "1rem", border: "1px solid var(--border-subtle)" }}>
                <span style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>🔄 {selectedModel} で分析中...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* 入力 */}
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              onCompositionStart={() => setComposing(true)}
              onCompositionEnd={(e) => { setComposing(false); setQuery((e.target as HTMLInputElement).value); }}
              onKeyDown={e => { if (e.key === "Enter" && !composing && query.trim() && !loading) ask(query); }}
              placeholder="日本語で自由に質問してください（例: 地域別の売上トップ5は？）"
              style={{ flex: 1, padding: "0.75rem 1rem", borderRadius: 10, border: "1px solid var(--border-subtle)", background: "var(--bg-card)", color: "var(--text-primary)", fontSize: "0.85rem" }}
            />
            <button
              onClick={() => query && !loading && ask(query)}
              disabled={!query || loading}
              style={{ padding: "0.75rem 1.5rem", borderRadius: 10, border: "none", background: "var(--accent-blue)", color: "#fff", fontWeight: 600, cursor: "pointer", fontSize: "0.85rem", opacity: !query || loading ? 0.5 : 1 }}
            >
              質問
            </button>
          </div>
        </div>

        {/* 右サイドバー */}
        <div>
          {/* サンプル質問 */}
          <h3 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: "0.25rem" }}>💡 質問例</h3>
          <p style={{ color: "var(--text-muted)", fontSize: "0.75rem", marginBottom: "0.75rem" }}>クリックしてお試しください</p>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem", marginBottom: "1.5rem" }}>
            {SAMPLE_QUESTIONS.map(s => (
              <button
                key={s}
                onClick={() => !loading && ask(s)}
                style={{ padding: "0.6rem 0.75rem", borderRadius: 8, border: "none", background: "var(--accent-blue)", color: "#fff", cursor: "pointer", textAlign: "left", fontSize: "0.7rem", lineHeight: 1.4, transition: "opacity 0.15s" }}
                onMouseEnter={e => (e.currentTarget.style.opacity = "0.85")}
                onMouseLeave={e => (e.currentTarget.style.opacity = "1")}
              >
                📋 {s}
              </button>
            ))}
          </div>

          {/* 利用可能なデータ */}
          <h3 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: "0.25rem" }}>📊 利用可能なデータ</h3>
          <p style={{ color: "var(--text-muted)", fontSize: "0.75rem", marginBottom: "0.75rem" }}>質問できる内容</p>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
            {AVAILABLE_DATA.map(d => (
              <div key={d.title} style={{ padding: "0.6rem 0.75rem", background: "var(--bg-card)", borderRadius: 8, border: "1px solid var(--border-subtle)" }}>
                <div style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--text-primary)", marginBottom: "0.1rem" }}>{d.icon} {d.title}</div>
                <div style={{ fontSize: "0.65rem", color: "var(--text-muted)" }}>{d.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
