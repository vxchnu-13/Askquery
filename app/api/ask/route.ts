import { generateSql } from "@/lib/gemini";
import { getSchema } from "@/lib/schema";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const question = typeof body?.question === "string" ? body.question.trim() : "";

  if (!question || question.length > 500) {
    return Response.json({ error: "Ask a question (max 500 characters)" }, { status: 400 });
  }

  try {
    const result = await generateSql(question, await getSchema());
    return Response.json(result);
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Could not generate SQL" }, { status: 500 });
  }
}
