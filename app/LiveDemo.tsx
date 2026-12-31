"use client";

import { useEffect, useState } from "react";

const QUESTION = "Which 3 cities sell the most?";
const SQL = `SELECT city, SUM(amount) AS sales
FROM orders GROUP BY city
ORDER BY sales DESC LIMIT 3;`;
// Real results from the sample database
const BARS: [string, number][] = [["Mumbai", 780740], ["Bengaluru", 728730], ["Chennai", 679070]];

export default function LiveDemo() {
  const [typed, setTyped] = useState(0);
  const done = typed >= QUESTION.length;

  useEffect(() => {
    if (done) return;
    const timer = setTimeout(() => setTyped(typed + 1), 60);
    return () => clearTimeout(timer);
  }, [typed, done]);

  return (
    <div className="rounded-xl border border-[#262626] bg-black p-5 shadow-[0_0_80px_-20px_#2563eb]">
      <p className="rounded-[10px] border border-[#3a3a3a] p-3">{QUESTION.slice(0, typed) || " "}</p>
      <div className={`transition-opacity duration-700 ${done ? "opacity-100" : "opacity-0"}`}>
        <pre className="my-4 whitespace-pre-wrap font-mono text-sm">{SQL}</pre>
        {BARS.map(([city, sales]) => (
          <div key={city} className="mb-2 text-sm">
            <p className="flex justify-between"><span>{city}</span><span>₹{sales.toLocaleString("en-IN")}</span></p>
            <div
              className="h-2 rounded bg-[#3b82f6] transition-all duration-1000"
              style={{ width: done ? `${(sales / BARS[0][1]) * 100}%` : "0%" }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}