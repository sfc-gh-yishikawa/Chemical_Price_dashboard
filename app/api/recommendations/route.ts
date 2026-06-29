import { querySnowflake } from "@/lib/snowflake";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const customerId = searchParams.get("customerId") || "";
  const productId = searchParams.get("productId") || "";

  try {
    if (customerId && productId) {
      const rows = await querySnowflake(`
        SELECT * FROM MFG.SUMMIT2026.PRICE_RECOMMENDATIONS
        WHERE CUSTOMER_ID = '${customerId}' AND PRODUCT_ID = '${productId}' LIMIT 1
      `);
      return Response.json(rows[0] || null);
    }
    const customers = await querySnowflake(`SELECT CUSTOMER_ID, CUSTOMER_NAME, REGION, TIER FROM MFG.SUMMIT2026.CUSTOMERS ORDER BY CUSTOMER_NAME`);
    const products = await querySnowflake(`SELECT PRODUCT_ID, PRODUCT_NAME, PRODUCT_CATEGORY FROM MFG.SUMMIT2026.PRODUCTS ORDER BY PRODUCT_NAME`);
    return Response.json({ customers, products });
  } catch (e) {
    console.error(new Date().toISOString(), "[recommendations]", e);
    return Response.json({ error: e instanceof Error ? e.message : "Failed" }, { status: 500 });
  }
}
