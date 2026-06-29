import { querySnowflake } from "@/lib/snowflake";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") || "";
  const chemical = searchParams.get("chemical") || "";
  const region = searchParams.get("region") || "";

  try {
    const wc: string[] = [];
    if (q) wc.push(`(TITLE ILIKE '%${q.replace(/'/g, "''")}%' OR CONTENT ILIKE '%${q.replace(/'/g, "''")}%')`);
    if (chemical) wc.push(`CHEMICAL = '${chemical}'`);
    if (region) wc.push(`REGION = '${region}'`);
    const where = wc.length > 0 ? wc.join(" AND ") : "1=1";

    const rows = await querySnowflake(`
      SELECT TITLE, CHEMICAL, REGION, SOURCE, PUBLISHED_DATE, CONTENT
      FROM MFG.SUMMIT2026.MARKET_REPORTS WHERE ${where} ORDER BY PUBLISHED_DATE DESC LIMIT 20
    `);
    return Response.json(rows);
  } catch (e) {
    console.error(new Date().toISOString(), "[reports]", e);
    return Response.json({ error: e instanceof Error ? e.message : "Failed" }, { status: 500 });
  }
}
