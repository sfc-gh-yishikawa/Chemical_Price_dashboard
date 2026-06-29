import { querySnowflake } from "@/lib/snowflake";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const rows = await querySnowflake(`
      SELECT 
        COALESCE(SUM(REVENUE), 0) AS TOTAL_REVENUE,
        COALESCE(SUM(MARGIN), 0) AS TOTAL_MARGIN,
        COALESCE(AVG(MARGIN_PCT), 0) AS AVG_MARGIN_PCT,
        COALESCE(SUM(VOLUME_MT), 0) AS TOTAL_VOLUME,
        COALESCE(SUM(CASE WHEN STATUS = '未解決' THEN 1 ELSE 0 END), 0) AS UNRESOLVED_DEALS
      FROM MFG.SUMMIT2026.DEALS
      WHERE DEAL_DATE >= DATEADD(day, -30, (SELECT MAX(DEAL_DATE) FROM MFG.SUMMIT2026.DEALS))
    `);
    return Response.json(rows[0] || {});
  } catch (e) {
    console.error(new Date().toISOString(), "[kpi]", e);
    return Response.json({ error: e instanceof Error ? e.message : "Failed" }, { status: 500 });
  }
}
