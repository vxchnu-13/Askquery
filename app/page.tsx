import Link from "next/link";
import LiveDemo from "./LiveDemo";
import evalResult from "@/eval/results.json";

const button = "zoom-sample inline-block rounded-[10px] px-6 py-3 text-sm font-bold";

const STEPS = [
  ["1. Ask", "Type a question in plain English. Vague? It asks you back."],
  ["2. Check", "Only read-only queries run. SQL errors get fixed automatically."],
  ["3. See", "Get the table, a chart, two insights and a CSV."],
];

export default function Landing() {
  return (
    <main className="mx-auto max-w-6xl p-4 md:p-6">
      <header className="flex items-center justify-between">
        <p className="text-lg font-bold">SQL Analyst</p>
        <Link href="/dashboard" className={`${button} border border-[#3a3a3a] bg-[#161616]`}>Log in</Link>
      </header>

      <section className="grid items-center gap-10 py-16 md:grid-cols-2">
        <div>
          <h1 className="text-5xl font-bold tracking-tight md:text-7xl">Ask your data.<br />Skip the SQL.</h1>
          <p className="my-6 max-w-md text-lg">Questions in, answers out, with the SQL shown so you can check it.</p>
          <Link href="/dashboard" className={`${button} bg-[#2563eb]`}>Try it now</Link>
          <p className="mt-6 text-sm">
            {evalResult.passed} of {evalResult.total} test questions correct on our sample database.
          </p>
        </div>
        <LiveDemo />
      </section>

      <section className="grid gap-8 border-t border-[#262626] py-10 md:grid-cols-3">
        {STEPS.map(([title, text]) => (
          <div key={title}>
            <h2 className="mb-2 text-xl font-bold">{title}</h2>
            <p>{text}</p>
          </div>
        ))}
      </section>
    </main>
  );
}