import { querySnowflake } from "@/lib/snowflake";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const rows = await querySnowflake(`
      SELECT FORECAST_DATE, SUM(ACTUAL_VOLUME) AS ACTUAL, SUM(PREDICTED_VOLUME) AS PREDICTED
      FROM MFG.SUMMIT2026.DEMAND_FORECAST GROUP BY FORECAST_DATE ORDER BY FORECAST_DATE
    `);
    return Response.json(rows);
  } catch (e) {
    console.error(new Date().toISOString(), "[forecast]", e);
    return Response.json({ error: e instanceof Error ? e.message : "Failed" }, { status: 500 });
  }
}
