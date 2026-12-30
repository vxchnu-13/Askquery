import { getDb } from "@/lib/db";
import { cleanSql } from "@/lib/safety";

// The outer SELECT forces a 100 row limit.
// Timeout (5s) is set on the read-only database user.
export async function runSql(query: string) {
  return getDb().query(`SELECT * FROM (${cleanSql(query)}) AS result LIMIT 100`);
}
