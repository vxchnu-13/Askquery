const BLOCKED = /\b(insert|update|delete|drop|alter|create|truncate|grant|revoke|copy|into|set_config|pg_\w+)\b/i;

export function cleanSql(sql: string) {
  return sql.trim().replace(/;$/, "").trim();
}

// Returns a reason if the SQL is not allowed, otherwise null.
export function checkSql(sql: string): string | null {
  const q = cleanSql(sql);
  if (!/^(select|with)\b/i.test(q)) return "Only SELECT queries are allowed";
  if (q.includes(";")) return "Only one statement is allowed";
  if (q.includes("--") || q.includes("/*")) return "Comments are not allowed";
  if (BLOCKED.test(q)) return "Query uses a blocked word";
  return null;
}
