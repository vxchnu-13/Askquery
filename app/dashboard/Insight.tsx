type Row = Record<string, unknown>;
const isNumber = (v: unknown) => v !== null && v !== "" && !isNaN(Number(v));
const show = (n: number) => n.toLocaleString("en-IN", { maximumFractionDigits: 2 });

export default function Insight({ rows }: { rows: Row[] }) {
  if (rows.length < 2) return null;

  const columns = Object.keys(rows[0]);
  const time = columns.find((c) => /month|date|year|day/i.test(c));
  const x = time ?? columns.find((c) => !isNumber(rows[0][c]));
  const y = columns.filter((c) => c !== x && !/(^|_)id$/i.test(c) && isNumber(rows[0][c])).pop();
  if (!x || !y) return null;

  const values = rows.map((r) => Number(r[y]));
  const max = Math.max(...values);
  const min = Math.min(...values);
  const name = (v: number) => String(rows[values.indexOf(v)][x]).split("T")[0];

  const average = values.reduce((a, b) => a + b, 0) / values.length;
  const first = values[0];
  const last = values[values.length - 1];

  let second = `Average of these ${values.length} results: ${show(average)}.`;
  if (time && first !== 0) {
    const change = ((last - first) / Math.abs(first)) * 100;
    second = `From first to last: ${change >= 0 ? "up" : "down"} ${show(Math.abs(change))}%.`;
  }

  return (
    <div className="mt-2 text-sm">
      <p>Highest: {name(max)} ({show(max)}). Lowest: {name(min)} ({show(min)}).</p>
      <p>{second}</p>
    </div>
  );
}