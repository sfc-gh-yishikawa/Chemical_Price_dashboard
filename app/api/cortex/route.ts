import { querySnowflake } from "@/lib/snowflake";
export const dynamic = "force-dynamic";

// All sample questions have guaranteed preset SQL
const PRESET_QUERIES: Record<string, string> = {
  "アジア太平洋の売上合計は？": `SELECT SUM(REVENUE) AS "売上合計" FROM MFG.SUMMIT2026.DEALS WHERE REGION = 'アジア太平洋' LIMIT 50`,
  "ベンゼンのマージン率はどのくらい？": `SELECT AVG(MARGIN_PCT) AS "マージン率" FROM MFG.SUMMIT2026.DEALS JOIN MFG.SUMMIT2026.PRODUCTS ON DEALS.PRODUCT_ID = PRODUCTS.PRODUCT_ID WHERE PRODUCTS.PRODUCT_NAME = 'ベンゼン' LIMIT 50`,
  "顧客ごとの取引数ランキング上位10": `SELECT CUSTOMER_NAME, COUNT(DEAL_ID) AS "取引数" FROM MFG.SUMMIT2026.DEALS JOIN MFG.SUMMIT2026.CUSTOMERS ON DEALS.CUSTOMER_ID = CUSTOMERS.CUSTOMER_ID GROUP BY CUSTOMER_NAME ORDER BY "取引数" DESC LIMIT 10`,
  "オレフィンカテゴリの製品一覧と平均販売価格": `SELECT P.PRODUCT_NAME AS "製品名", AVG(D.SELLING_PRICE) AS "平均販売価格" FROM MFG.SUMMIT2026.PRODUCTS P JOIN MFG.SUMMIT2026.DEALS D ON P.PRODUCT_ID = D.PRODUCT_ID WHERE P.PRODUCT_CATEGORY = 'オレフィン' GROUP BY P.PRODUCT_NAME LIMIT 50`,
  "原料トレンドが上昇中の推奨価格データ": `SELECT P.PRODUCT_NAME AS "製品名", C.CUSTOMER_NAME AS "顧客名", PR.RECOMMENDED_PRICE AS "推奨価格", PR.FLOOR_PRICE AS "下限価格", PR.INVENTORY_LEVEL AS "在庫レベル", PR.FEEDSTOCK_COST_TREND AS "原料トレンド" FROM MFG.SUMMIT2026.PRICE_RECOMMENDATIONS PR JOIN MFG.SUMMIT2026.PRODUCTS P ON PR.PRODUCT_ID=P.PRODUCT_ID JOIN MFG.SUMMIT2026.CUSTOMERS C ON PR.CUSTOMER_ID=C.CUSTOMER_ID WHERE PR.FEEDSTOCK_COST_TREND = '上昇' LIMIT 20`,
  "ポリプロピレン ホモポリマーの取引データを5件表示": `SELECT * FROM MFG.SUMMIT2026.DEALS WHERE PRODUCT_ID IN (SELECT PRODUCT_ID FROM MFG.SUMMIT2026.PRODUCTS WHERE PRODUCT_NAME = 'ポリプロピレン ホモポリマー') LIMIT 5`,
};

// Meta questions
const META_ANSWERS: Record<string, string> = {
  "何ができ": "以下のデータについて日本語で質問できます：\n\n📊 取引分析 — 地域別/製品別/顧客別の売上・マージン集計\n💰 価格情報 — 推奨価格・下限価格・目標価格\n📈 トレンド — 月別売上推移、原料価格動向\n📦 在庫状況 — 危険レベルの製品特定\n👥 顧客分析 — ティア別（ゴールド/シルバー/ブロンズ）実績\n\n右のサンプル質問をクリックするか、自由に入力してください。",
  "ヘルプ": "右のサンプル質問をクリックするか、日本語で自由に質問してください。\n例：「アジア太平洋の売上は？」「ベンゼンのマージンは？」",
  "使い方": "質問を入力して「質問」ボタンを押すと、AIがSQLを生成してSnowflakeのデータを取得します。",
};

// Models list
export async function GET() {
  return Response.json({ models: [
    "mistral-large2", "mistral-large", "llama3.1-70b", "llama3.1-8b",
    "mistral-7b", "llama3-70b", "llama3-8b", "mixtral-8x7b",
  ]});
}

const SCHEMA_PROMPT = `あなたはSnowflake SQLの専門家です。ユーザーの日本語の質問に対して、正確なSELECT文を1つだけ返してください。
説明やマークダウンは不要です。SQL文だけを返してください。

利用可能なテーブル（スキーマ: MFG.SUMMIT2026）:

DEALS: DEAL_ID, DEAL_DATE(日付), CUSTOMER_ID, PRODUCT_ID, VOLUME_MT(取引量), SELLING_PRICE(販売価格), COST_PER_MT(コスト), REVENUE(売上), MARGIN(マージン額), MARGIN_PCT(マージン率%), STATUS(有効/完了/未解決), REGION(北米/欧州/アジア太平洋/中東/中南米)

CUSTOMERS: CUSTOMER_ID, CUSTOMER_NAME, TIER(ゴールド/シルバー/ブロンズ), REGION, INDUSTRY

PRODUCTS: PRODUCT_ID, PRODUCT_NAME, PRODUCT_CATEGORY(ポリマー/芳香族/中間体/オレフィン), BASE_PRICE

PRICE_RECOMMENDATIONS: CUSTOMER_ID, PRODUCT_ID, RECOMMENDED_PRICE, FLOOR_PRICE, TARGET_PRICE, COST_TO_SERVE, INVENTORY_LEVEL(健全/低水準/危険), FEEDSTOCK_COST_TREND(安定/上昇/下降), DEMAND_TREND(成長/安定/減少)

REGIONAL_PERFORMANCE: REGION, TOTAL_REVENUE, TOTAL_MARGIN, AVG_MARGIN_PCT, DEAL_COUNT

重要ルール:
- SELECT文のみ（INSERT/UPDATE/DELETE禁止）
- テーブル名はMFG.SUMMIT2026.テーブル名で完全修飾
- 日本語のカラムエイリアスはダブルクォートで囲む: AS "売上"
- 結果はLIMIT 50以内
- JOINが必要な場合は適切なON条件を使用`;

export async function POST(request: Request) {
  try {
    const { question, model } = await request.json();
    if (!question) return Response.json({ error: "質問がありません" }, { status: 400 });
    const selectedModel = model || "mistral-large2";

    // Meta questions
    const metaKey = Object.keys(META_ANSWERS).find(k => question.includes(k));
    if (metaKey) {
      return Response.json({ sql: null, data: [], answer: META_ANSWERS[metaKey], model: selectedModel });
    }

    // Preset queries (exact match)
    if (PRESET_QUERIES[question]) {
      const rows = await querySnowflake(PRESET_QUERIES[question]);
      return Response.json({ sql: PRESET_QUERIES[question], data: rows, model: selectedModel });
    }

    // LLM-generated SQL
    try {
      const prompt = `${SCHEMA_PROMPT}\n\n質問: ${question}`;
      const llmResult = await querySnowflake(`
        SELECT SNOWFLAKE.CORTEX.COMPLETE('${selectedModel}', '${prompt.replace(/'/g, "''")}') AS response
      `);
      let sql = (llmResult[0]?.RESPONSE || "").trim();

      // Clean up LLM response
      const codeBlock = sql.match(/```(?:sql)?\s*([\s\S]*?)```/);
      if (codeBlock) sql = codeBlock[1].trim();
      const selectPos = sql.toUpperCase().indexOf("SELECT");
      if (selectPos > 0) sql = sql.substring(selectPos);
      sql = sql.replace(/;[\s\S]*$/, "").trim();

      if (!sql.toUpperCase().startsWith("SELECT")) {
        return Response.json({ sql: null, data: [], answer: sql || "SQLを生成できませんでした。質問を具体的にしてみてください。", model: selectedModel });
      }

      const rows = await querySnowflake(sql);
      return Response.json({ sql, data: rows, model: selectedModel });
    } catch (llmErr) {
      // Fallback: show category summary
      const fallback = `SELECT p.PRODUCT_CATEGORY AS "カテゴリ", COUNT(*) AS "取引数", ROUND(AVG(d.MARGIN_PCT),1) AS "平均マージン率", ROUND(SUM(d.REVENUE),0) AS "売上合計" FROM MFG.SUMMIT2026.DEALS d JOIN MFG.SUMMIT2026.PRODUCTS p ON d.PRODUCT_ID=p.PRODUCT_ID GROUP BY p.PRODUCT_CATEGORY ORDER BY "売上合計" DESC`;
      const rows = await querySnowflake(fallback);
      return Response.json({ sql: fallback, data: rows, model: selectedModel, error: "AI生成に失敗したため、デフォルト集計を表示しています。" });
    }
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : "エラーが発生しました" }, { status: 500 });
  }
}
