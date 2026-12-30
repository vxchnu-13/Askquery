import { getDb } from "@/lib/db";

export async function getSchema() {
  const sql = getDb();
  const columns = await sql`
    SELECT table_name, column_name, data_type
    FROM information_schema.columns
    WHERE table_schema = 'public'
    ORDER BY table_name, ordinal_position
  `;
  // Real values, so the model knows 'Laptop' is a product and not a category
  const values = await sql`
    SELECT 'products.name' AS col, name AS value FROM products
    UNION SELECT 'products.category', category FROM products
    UNION SELECT 'customers.city', city FROM customers
    ORDER BY 1, 2
  `;

  const tables: Record<string, string[]> = {};
  for (const c of columns) {
    (tables[c.table_name] ??= []).push(`${c.column_name} ${c.data_type}`);
  }
  const known: Record<string, string[]> = {};
  for (const v of values) (known[v.col] ??= []).push(v.value);

  return [
    ...Object.entries(tables).map(([t, cols]) => `${t}(${cols.join(", ")})`),
    "Known values:",
    ...Object.entries(known).map(([col, list]) => `${col}: ${list.join(", ")}`),
  ].join("\n");
}
