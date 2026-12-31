import { NeonDbError } from "@neondatabase/serverless";
import { generateSql } from "@/lib/gemini";
import { runSql } from "@/lib/run";
import { checkSql } from "@/lib/safety";
import { getSchema } from "@/lib/schema";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const question = typeof body?.question === "string" ? body.question.trim() : "";

  if (!question || question.length > 500) {
    return Response.json({ error: "Ask a question (max 500 characters)" }, { status: 400 });
  }

  const last =
    typeof body?.last?.question === "string" && typeof body.last.sql === "string"
      ? { question: body.last.question.slice(0, 500), sql: body.last.sql.slice(0, 2000) }
      : undefined;

  try {
    const schema = await getSchema();
    let previous: { sql: string; error: string } | undefined;

    // 1 first try + 3 retries
    for (let attempt = 1; attempt <= 4; attempt++) {
      const { sql, explanation, clarification, options } = await generateSql(question, schema, previous, last);
      if (clarification) return Response.json({ clarification, options: options ?? [] });

      const problem = checkSql(sql);
      if (problem) return Response.json({ error: problem, sql }, { status: 400 });

      try {
        const rows = await runSql(sql);
        return Response.json({ sql, explanation, rows, attempts: attempt });
      } catch (error) {
        // retry only database query errors, not network errors
        if (!(error instanceof NeonDbError && error.code)) throw error;
        console.error(`Attempt ${attempt} failed:`, error.message);
        previous = { sql, error: error.message };
      }
    }
    return Response.json({ error: "Query failed after 3 retries", sql: previous?.sql }, { status: 422 });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Something went wrong" }, { status: 500 });
  }
}
