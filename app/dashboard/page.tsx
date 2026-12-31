"use client";

import { useState } from "react";
import Tabs from "./Tabs";
import Chart from "./Chart";
import Insight from "./Insight";
import Actions from "./Actions";
import ResultTable from "./ResultTable";
import evalResult from "@/eval/results.json";

type Result = { question: string; sql: string; explanation: string; rows: Record<string, unknown>[] };

const SAMPLES = ["Top 5 customers", "Monthly sales", "Sales by city"];
const card = "rounded-xl border border-[#262626] bg-black p-4";
const secondary = "rounded-[10px] border border-[#3a3a3a] bg-[#161616] px-4 py-2 text-sm";

export default function Dashboard() {
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [last, setLast] = useState<{ question: string; sql: string } | null>(null);
  const [clarify, setClarify] = useState<{ clarification: string; options: string[] } | null>(null);
  const [times, setTimes] = useState<number[]>([]); // seconds per answered query

  const [tab, setTab] = useState("Ask");
  const [history, setHistory] = useState<string[]>([]);
  const [schema, setSchema] = useState("");

  function readHistory(): string[] {
    try { return JSON.parse(localStorage.getItem("history") ?? "[]"); } catch { return []; }
  }

  async function openTab(name: string) {
    setTab(name);
    if (name === "History") setHistory(readHistory());
    if (name === "Schema" && !schema) {
      const data = await fetch("/api/schema").then((r) => r.json()).catch(() => ({}));
      setSchema(data.schema ?? "Could not load schema");
    }
  }

  async function ask(q: string) {
    if (!q.trim() || loading) return;
    setQuestion(q);
    setLoading(true);
    setError("");
    setResult(null);
    setClarify(null);
    setCopied(false);
    const start = Date.now();

    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q, last }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      if (data.clarification) {
        setClarify(data);
        return;
      }
      setResult({ ...data, question: q });
      setLast({ question: q, sql: data.sql });
      localStorage.setItem("history", JSON.stringify([q, ...readHistory().filter((x) => x !== q)].slice(0, 20)));
      setTimes((t) => [...t, (Date.now() - start) / 1000]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  const average = times.length
    ? (times.reduce((a, b) => a + b, 0) / times.length).toFixed(1)
    : "--";
  const stats = [
    ["Accuracy", `${evalResult.accuracy ?? "--"}%`],
    ["Queries (this session)", times.length],
    ["Avg response time", `${average} s`],
  ];

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside className="border-b border-[#262626] bg-black p-6 md:w-48 md:border-r md:border-b-0">
        <h1 className="mb-4 text-lg font-bold">SQL Analyst</h1>
        <nav className="flex flex-wrap gap-4 text-sm md:flex-col">
          {["Ask", "History", "Schema", "Eval", "About"].map((item) => (
            <button key={item} onClick={() => openTab(item)} className={`zoom-tab text-left ${tab === item ? "font-bold" : "opacity-60"}`}>{item}</button>
          ))}
        </nav>
      </aside>

      <main className="min-w-0 flex-1 space-y-4 p-4 md:p-6">
        {tab !== "Ask" ? (
          <Tabs tab={tab} history={history} schema={schema} onPick={(q) => { setTab("Ask"); ask(q); }} />
        ) : (
          <>
        <section className={card}>
          <h2 className="mb-2 font-bold">Ask</h2>
          <div className="flex gap-3">
            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && ask(question)}
              maxLength={500}
              placeholder="Unga kelvi?"
              className="min-w-0 flex-1 rounded-[10px] border border-[#3a3a3a] bg-black p-2"
            />
            <button
              onClick={() => ask(question)}
              disabled={loading || !question.trim()}
              className="zoom-run rounded-[10px] bg-[#2563eb] px-5 disabled:opacity-50"
            >
              Run
            </button>
          </div>
          <div className="mt-3 flex flex-wrap gap-3">
            {SAMPLES.map((s) => (
              <button key={s} onClick={() => ask(s)} disabled={loading} className={`zoom-sample ${secondary}`}>{s}</button>
            ))}
          </div>
        </section>

        {last && (
          <p className="text-sm">
            Follow-up to: {last.question}{" "}
            <button onClick={() => setLast(null)} className={`zoom-copy ${secondary}`}>New topic</button>
          </p>
        )}
        <div className="grid gap-4 md:grid-cols-3">
          {stats.map(([label, value]) => (
            <div key={label} className={card}>
              <p className="text-sm">{label}</p>
              <p className="text-3xl font-bold">{value}</p>
            </div>
          ))}
        </div>

        {clarify && (
          <section className={card}>
            <p className="mb-3">{clarify.clarification}</p>
            <div className="flex flex-wrap gap-3">
              {clarify.options.map((o) => (
                <button key={o} onClick={() => ask(`${question} (${o})`)} className={`zoom-sample ${secondary}`}>{o}</button>
              ))}
            </div>
          </section>
        )}
        {loading && <p className={card}>Thinking...</p>}
        {error && <p className={`${card} text-[#f87171]`}>{error}</p>}
        {!loading && !error && !result && !clarify && <p className={card}>Ask a question to see the answer here.</p>}

        {result && (
          <>
            <section className={card}>
              <h2 className="mb-2 font-bold">Answer</h2>
              <p>{result.explanation}</p>
              <Insight rows={result.rows} />
            </section>
            <section className={card}>
              <h2 className="mb-2 font-bold">SQL</h2>
              <pre className="mb-3 whitespace-pre-wrap font-mono text-sm">{result.sql}</pre>
              <button
                onClick={() => navigator.clipboard.writeText(result.sql).then(() => setCopied(true))}
                className={`zoom-copy ${secondary}`}
              >
                {copied ? "Copied" : "Copy"}
              </button>
            </section>
            <Chart rows={result.rows} />
            <section className={card}>
              <h2 className="mb-2 font-bold">Result table</h2>
              <ResultTable rows={result.rows} />
              <Actions question={result.question} rows={result.rows} />
            </section>
          </>
        )}
          </>
        )}
      </main>
    </div>
  );
}
