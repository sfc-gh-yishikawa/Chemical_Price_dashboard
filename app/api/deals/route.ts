import { querySnowflake } from "@/lib/snowflake";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") || "spread";

  try {
    if (type === "spread") {
      const rows = await querySnowflake(`
        SELECT DEAL_DATE, AVG(SELLING_PRICE) AS AVG_SELLING_PRICE
        FROM MFG.SUMMIT2026.DEALS GROUP BY DEAL_DATE ORDER BY DEAL_DATE
      `);
      return Response.json(rows);
    }
    if (type === "feedstock") {
      const rows = await querySnowflake(`
        SELECT PRICE_DATE AS DEAL_DATE, AVG(PRICE_PER_MT) AS AVG_FEEDSTOCK_COST
        FROM MFG.SUMMIT2026.FEEDSTOCK_PRICES
        WHERE FEEDSTOCK_NAME = '原油ブレント'
        GROUP BY PRICE_DATE ORDER BY PRICE_DATE
      `);
      return Response.json(rows);
    }
    if (type === "quality") {
      const rows = await querySnowflake(`
        SELECT STATUS, COUNT(*) AS CNT FROM MFG.SUMMIT2026.DEALS GROUP BY STATUS
      `);
      return Response.json(rows);
    }
    if (type === "waterfall") {
      const rows = await querySnowflake(`
        SELECT p.PRODUCT_CATEGORY, SUM(d.MARGIN) AS CATEGORY_MARGIN
        FROM MFG.SUMMIT2026.DEALS d
        JOIN MFG.SUMMIT2026.PRODUCTS p ON d.PRODUCT_ID = p.PRODUCT_ID
        GROUP BY p.PRODUCT_CATEGORY ORDER BY CATEGORY_MARGIN DESC
      `);
      return Response.json(rows);
    }
    if (type === "regional") {
      const rows = await querySnowflake(`SELECT * FROM MFG.SUMMIT2026.REGIONAL_PERFORMANCE ORDER BY TOTAL_MARGIN DESC`);
      return Response.json(rows);
    }
    if (type === "alerts") {
      const rows = await querySnowflake(`
        SELECT FEEDSTOCK_NAME, PRICE_DATE, PRICE_PER_MT, CHANGE_PCT
        FROM MFG.SUMMIT2026.FEEDSTOCK_PRICES
        WHERE ABS(CHANGE_PCT) > 3.0 ORDER BY PRICE_DATE DESC LIMIT 10
      `);
      return Response.json(rows);
    }
    return Response.json([]);
  } catch (e) {
    console.error(new Date().toISOString(), "[deals]", e);
    return Response.json({ error: e instanceof Error ? e.message : "Failed" }, { status: 500 });
  }
}
