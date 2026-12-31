import { connection } from "next/server";
import { getSchema } from "@/lib/schema";

export async function GET() {
  await connection();
  try {
    return Response.json({ schema: await getSchema() });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Could not load schema" }, { status: 500 });
  }
}
