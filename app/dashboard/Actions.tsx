"use client";

import { useState } from "react";

type Row = Record<string, unknown>;

export function readFavourites(): string[] {
  try { return JSON.parse(localStorage.getItem("favourites") ?? "[]"); } catch { return []; }
}

// Quotes every cell. Text starting with = + - @ gets a ' so Excel won't run it as a formula.
function cell(v: unknown) {
  let s = String(v ?? "");
  if (/^[=+\-@]/.test(s) && isNaN(Number(s))) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
}

function downloadCsv(rows: Row[]) {
  const columns = Object.keys(rows[0]);
  const lines = [columns, ...rows.map((r) => columns.map((c) => r[c]))];
  const csv = "\uFEFF" + lines.map((line) => line.map(cell).join(",")).join("\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  link.download = "result.csv";
  link.click();
  URL.revokeObjectURL(link.href);
}

export default function Actions({ question, rows }: { question: string; rows: Row[] }) {
  const [saved, setSaved] = useState(() => readFavourites().includes(question));
  const button = "zoom-copy rounded-[10px] border border-[#3a3a3a] bg-[#161616] px-4 py-2 text-sm";

  function toggle() {
    const others = readFavourites().filter((q) => q !== question);
    localStorage.setItem("favourites", JSON.stringify(saved ? others : [question, ...others]));
    setSaved(!saved);
  }

  return (
    <div className="mt-3 flex flex-wrap gap-3">
      {rows.length > 0 && <button onClick={() => downloadCsv(rows)} className={button}>Download CSV</button>}
      <button onClick={toggle} className={button}>{saved ? "★ Saved" : "☆ Save favourite"}</button>
    </div>
  );
}