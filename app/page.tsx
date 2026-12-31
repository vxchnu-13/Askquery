import Link from "next/link";

const button = "zoom-sample inline-block rounded-[10px] px-6 py-3 text-sm font-bold";
const card = "rounded-xl border border-[#262626] bg-black p-6";

const FEATURES = [
  ["Safe by design", "Read-only queries only."],
  ["Self-correcting", "Fixes its own SQL errors."],
  ["Measured", "Tested with an eval set."],
];

export default function Landing() {
  return (
    <main className="mx-auto max-w-5xl p-4 md:p-6">
      <header className="flex items-center justify-between">
        <p className="text-lg font-bold">SQL Analyst</p>
        <Link href="/dashboard" className={`${button} border border-[#3a3a3a] bg-[#161616]`}>Log in</Link>
      </header>

      <section className="py-14 text-center">
        <h1 className="text-4xl font-bold md:text-6xl">Ask your data.<br />Skip the SQL.</h1>
        <p className="mx-auto my-6 max-w-lg text-lg">
          Type a question in plain English. Get the query, the table and the chart.
        </p>
        <Link href="/dashboard" className={`${button} bg-[#2563eb]`}>Get started</Link>
      </section>

      <pre className={`${card} mb-4 overflow-x-auto font-mono text-sm`}>
        {`> Which city has the highest sales?
SELECT city, SUM(amount) FROM orders
GROUP BY city ORDER BY 2 DESC LIMIT 1;`}
      </pre>

      <div className="grid gap-4 md:grid-cols-3">
        {FEATURES.map(([title, text]) => (
          <div key={title} className={card}>
            <h2 className="font-bold">{title}</h2>
            <p>{text}</p>
          </div>
        ))}
      </div>
    </main>
  );
}