export async function generateSql(question: string, schema: string, previous?: { sql: string; error: string }) {
  const key = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL;
  if (!key || !model) throw new Error("Gemini settings missing in .env.local");

  const prompt = `You write PostgreSQL for this database:
${schema}

Joins: orders.customer_id = customers.id, order_items.order_id = orders.id,
order_items.product_id = products.id. orders.amount is the order total.

Write one SELECT query that answers the question.
Use only these tables and columns. Explain it in one simple sentence.

Also select the value you compare or rank by, with a clear column name.
Do not use SQL comments.
Order monthly or date results by time, other grouped results by largest value first.

Question: ${question}
${previous ? `This SQL failed: ${previous.sql}
Error: ${previous.error}
Fix it.` : ""}`;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: { sql: { type: "STRING" }, explanation: { type: "STRING" } },
            required: ["sql", "explanation"],
          },
        },
      }),
      signal: AbortSignal.timeout(20000),
    },
  );
  if (!res.ok) throw new Error(`Gemini ${res.status}: ${await res.text()}`);

  const data = await res.json();
  return JSON.parse(data.candidates[0].content.parts[0].text) as {
    sql: string;
    explanation: string;
  };
}
