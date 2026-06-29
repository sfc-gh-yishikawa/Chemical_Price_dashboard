import { querySnowflake } from "@/lib/snowflake";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") || "indices";

  try {
    if (type === "indices") {
      const rows = await querySnowflake(`SELECT DISTINCT INDEX_CODE FROM MFG.SUMMIT2026.MARKET_PRICES ORDER BY INDEX_CODE`);
      return Response.json(rows);
    }
    if (type === "prices") {
      const codes = searchParams.get("codes") || "";
      const codeList = codes.split(",").map(c => `'${c.trim()}'`).join(",");
      const rows = await querySnowflake(`
        SELECT PRICE_DATE, INDEX_CODE, INDEX_VALUE
        FROM MFG.SUMMIT2026.MARKET_PRICES
        WHERE INDEX_CODE IN (${codeList})
        ORDER BY PRICE_DATE
      `);
      return Response.json(rows);
    }
    if (type === "all") {
      const rows = await querySnowflake(`SELECT * FROM MFG.SUMMIT2026.MARKET_PRICES ORDER BY PRICE_DATE DESC LIMIT 200`);
      return Response.json(rows);
    }
    if (type === "feedstock") {
      const rows = await querySnowflake(`
        SELECT PRICE_DATE, FEEDSTOCK_NAME, PRICE_PER_MT
        FROM MFG.SUMMIT2026.FEEDSTOCK_PRICES ORDER BY PRICE_DATE
      `);
      return Response.json(rows);
    }
    return Response.json([]);
  } catch (e) {
    console.error(new Date().toISOString(), "[market]", e);
    return Response.json({ error: e instanceof Error ? e.message : "Failed" }, { status: 500 });
  }
}
