import { querySnowflake } from "@/lib/snowflake";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const rows = await querySnowflake(`SELECT * FROM MFG.SUMMIT2026.ELASTICITY_MATRIX`);
    return Response.json(rows);
  } catch (e) {
    console.error(new Date().toISOString(), "[elasticity]", e);
    return Response.json({ error: e instanceof Error ? e.message : "Failed" }, { status: 500 });
  }
}
