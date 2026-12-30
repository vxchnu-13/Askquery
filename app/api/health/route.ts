import { connection } from "next/server";
import { getDb } from "@/lib/db";

export async function GET() {
  await connection(); // run on every request, not at build time

  try {
    const sql = getDb();
    const [counts] = await sql`
      SELECT
        (SELECT COUNT(*) FROM customers)::int   AS customers,
        (SELECT COUNT(*) FROM products)::int    AS products,
        (SELECT COUNT(*) FROM orders)::int      AS orders,
        (SELECT COUNT(*) FROM order_items)::int AS order_items
    `;
    return Response.json({ ok: true, counts });
  } catch (error) {
    console.error(error); // details stay in the server log
    return Response.json({ ok: false, error: "Database connection failed" }, { status: 500 });
  }
}
