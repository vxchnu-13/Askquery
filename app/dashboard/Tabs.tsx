import { readFavourites } from "./Actions";
import evalResult from "@/eval/results.json";
import questions from "@/eval/questions.json";

const card = "rounded-xl border border-[#262626] bg-black p-4";
const report = evalResult as {
  accuracy: number | null; passed?: number; total?: number;
  model?: string; failures?: { question: string }[];
};

type Props = { tab: string; history: string[]; schema: string; onPick: (q: string) => void };

export default function Tabs({ tab, history, schema, onPick }: Props) {
  if (tab === "History")
    return (
      <section className={card}>
        <h2 className="mb-2 font-bold">Favourites</h2>
        {readFavourites().length === 0 && <p>No favourites yet.</p>}
        {readFavourites().map((q) => (
          <button key={q} onClick={() => onPick(q)} className="zoom-history block py-1 text-left hover:underline">★ {q}</button>
        ))}
        <h2 className="mt-4 mb-2 font-bold">History</h2>
        {history.length === 0 && <p>No questions yet.</p>}
        {history.map((q) => (
          <button key={q} onClick={() => onPick(q)} className="zoom-history block py-1 text-left hover:underline">{q}</button>
        ))}
      </section>
    );

  if (tab === "Schema")
    return (
      <section className={card}>
        <h2 className="mb-2 font-bold">Schema</h2>
        <pre className="whitespace-pre-wrap font-mono text-sm">{schema || "Loading..."}</pre>
      </section>
    );

  if (tab === "Eval")
    return (
      <section className={card}>
        <h2 className="mb-2 font-bold">Eval</h2>
        <p>
          Score: {report.passed ?? "--"}/{report.total ?? "--"} ({report.accuracy ?? "--"}%), model: {report.model ?? "--"}
        </p>
        <ol className="mt-3 list-decimal pl-5 text-sm">
          {questions.map(({ q }) => (
            <li key={q} className={report.accuracy === null ? "" : report.failures?.some((f) => f.question === q) ? "text-[#f87171]" : "text-[#4ade80]"}>{q}</li>
          ))}
        </ol>
      </section>
    );

  return (
    <section className={card}>
      <h2 className="mb-2 font-bold">About</h2>
      <p>AskQuery turns an English question into SQL using Gemini.</p>
      <p className="my-2">Question → schema → SQL → safety check → read-only database → result (retries on SQL error).</p>
      <a href="https://github.com/vxchnu-13/Askquery" target="_blank" rel="noreferrer" className="underline">GitHub</a>
    </section>
  );
}
