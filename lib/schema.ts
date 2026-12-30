import { getDb } from "@/lib/db";

// Returns lines like: orders(id integer, city text, ...)
export async function getSchema() {
  const sql = getDb();
  const rows = await sql`
    SELECT table_name, column_name, data_type
    FROM information_schema.columns
    WHERE table_schema = 'public'
    ORDER BY table_name, ordinal_position
  `;

  const tables: Record<string, string[]> = {};
  for (const r of rows) {
    (tables[r.table_name] ??= []).push(`${r.column_name} ${r.data_type}`);
  }
  return Object.entries(tables)
    .map(([name, cols]) => `${name}(${cols.join(", ")})`)
    .join("\n");
}
