import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type Row = Record<string, unknown>;
const isNumber = (v: unknown) => v !== null && v !== "" && !isNaN(Number(v));

export default function Chart({ rows }: { rows: Row[] }) {
  if (rows.length < 2) return null; // one value needs no chart

  const columns = Object.keys(rows[0]);
  const timeColumn = columns.find((c) => /month|date|year|day/i.test(c));
  const x = timeColumn ?? columns.find((c) => !isNumber(rows[0][c]));
  const y = columns.filter((c) => c !== x && !/(^|_)id$/i.test(c) && isNumber(rows[0][c])).pop();
  if (!x || !y) return null;

  const data = rows.map((r) => {
    const label = String(r[x]);
    return {
      [x]: /^\d{4}-\d\d-\d\dT/.test(label) ? new Date(label).toLocaleDateString("en-CA") : label,
      [y]: Number(r[y]),
    };
  });

  const axes = (
    <>
      <CartesianGrid stroke="#262626" />
      <XAxis dataKey={x} stroke="#ffffff" fontSize={12} />
      <YAxis stroke="#ffffff" fontSize={12} width={70} />
      <Tooltip contentStyle={{ background: "#000000", border: "1px solid #262626" }} cursor={{ fill: "#161616" }} />
    </>
  );

  return (
    <section className="rounded-xl border border-[#262626] bg-black p-4">
      <h2 className="mb-2 font-bold">Chart</h2>
      <ResponsiveContainer width="100%" height={300}>
        {timeColumn ? (
          <LineChart data={data}>{axes}<Line dataKey={y} stroke="#3b82f6" strokeWidth={2} /></LineChart>
        ) : (
          <BarChart data={data}>{axes}<Bar dataKey={y} fill="#3b82f6" /></BarChart>
        )}
      </ResponsiveContainer>
    </section>
  );
}