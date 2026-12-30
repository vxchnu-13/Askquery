import { neon } from "@neondatabase/serverless";

// The app only ever connects as the read-only user.
export function getDb() {
  const url = process.env.DATABASE_URL_READONLY;
  if (!url) throw new Error("DATABASE_URL_READONLY is missing in .env.local");
  return neon(url);
}
