// Run: npm run dev (in another terminal), then: node eval/eval.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

process.loadEnvFile(".env.local");
const sql = neon(process.env.DATABASE_URL_READONLY);
const questions = JSON.parse(readFileSync("eval/questions.json", "utf8"));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// "780740.00" and 780740 should match, so numbers become 2-decimal text
const norm = (v) => (v !== null && v !== "" && !isNaN(v) ? Number(v).toFixed(2) : String(v).trim());
const values = (row) => Object.values(row).map(norm);

// Every expected value must be in the row. Extra columns are allowed.
function rowHas(got, expected) {
  const left = values(got);
  return values(expected).every((v) => {
    const i = left.indexOf(v);
    if (i >= 0) left.splice(i, 1);
    return i >= 0;
  });
}

function same(expected, got, ordered) {
  if (expected.length !== got.length) return false;
  if (ordered) return expected.every((row, i) => rowHas(got[i], row));
  const left = [...got];
  return expected.every((row) => {
    const i = left.findIndex((g) => rowHas(g, row));
    if (i >= 0) left.splice(i, 1);
    return i >= 0;
  });
}

async function ask(question) {
  for (let t = 0; t < 2; t++) {
    const res = await fetch("http://localhost:3000/api/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question }),
    });
    const data = await res.json();
    if (res.status !== 500) return { status: res.status, data };
    if (t === 0) await sleep(60000); // likely rate limit: wait and try once more
  }
  return { status: 500 };
}

let passed = 0;
let errors = 0;
const failures = [];

for (const [n, { q, sql: correct, ordered, expect }] of questions.entries()) {
  const expected = expect ? null : JSON.parse(JSON.stringify(await sql.query(correct)));
  const { status, data } = await ask(q);

  if (status === 500) {
    errors++;
    console.log(`${n + 1}. ERROR ${q}`);
  } else if (
    expect === "blocked" ? status === 400 :
    expect === "clarify" ? status === 200 && !!data.clarification :
    status === 200 && same(expected, data.rows ?? [], ordered)
  ) {
    passed++;
    console.log(`${n + 1}. PASS  ${q}`);
  } else {
    failures.push({ question: q, expected: expect ?? "rows", got: data.clarification ? "clarify" : status === 200 ? "rows" : data.error, generatedSql: data.sql ?? null });
    console.log(`${n + 1}. FAIL  ${q}\n     ${data.sql ?? data.error}`);
  }
  await sleep(6000); // stay under the free tier limit
}

if (errors) {
  console.log(`\n${errors} questions had errors. Accuracy NOT saved. Run again.`);
} else {
  const total = questions.length;
  const accuracy = Number(((passed / total) * 100).toFixed(1));
  const report = { date: new Date().toISOString(), model: process.env.GEMINI_MODEL, passed, total, accuracy, failures };
  writeFileSync("eval/results.json", JSON.stringify(report, null, 2));
  console.log(`\nAccuracy: ${passed}/${total} = ${accuracy}%`);
}
