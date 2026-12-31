import Link from "next/link";

// Real totals from the sample database
const CITIES: [string, number][] = [
  ["Mumbai", 780740],
  ["Bengaluru", 728730],
  ["Chennai", 679070],
  ["Delhi", 642340],
  ["Coimbatore", 620690],
  ["Kochi", 487810],
  ["Kolkata", 329660],
];

export default function Landing() {
  return (
    <main className="flex min-h-screen flex-col bg-black px-[5%] py-8">
      <header className="flex items-center justify-between">
        <p className="font-bold">SQL Analyst</p>
        <div className="flex gap-3">
          <Link href="/login#signup" className="zoom-sample rounded-[10px] bg-[#2563eb] px-4 py-3">Create account</Link>
          <Link href="/login" className="zoom-sample rounded-[10px] border border-[#3a3a3a] bg-[#161616] px-4 py-3">Log in</Link>
        </div>
      </header>

      <section className="flex flex-1 flex-wrap items-center gap-12 py-10">
        <div className="flex flex-[1_1_340px] flex-col items-start gap-7">
          <h1 className="text-7xl leading-none font-extrabold tracking-tighter md:text-8xl">
            ASK.<br />SEE.<br />KNOW.
          </h1>
          <p className="text-xl">“Sales by city” is all you type.</p>
          <Link href="/login" className="zoom-sample rounded-[10px] bg-white px-8 py-4 font-bold text-black">
            Get started
          </Link>
        </div>

        <div className="flex flex-[2_1_300px] flex-col gap-1.5">
          {CITIES.map(([city, sales]) => (
            <div
              key={city}
              className="flex items-center justify-between gap-3 px-4 py-2.5 text-2xl font-extrabold md:text-3xl"
              style={{ background: `linear-gradient(90deg, #1d4ed8 ${(sales / CITIES[0][1]) * 100}%, #111111 0)` }}
            >
              <span>{city}</span>
              <span className="text-lg">₹{sales.toLocaleString("en-IN")}</span>
            </div>
          ))}
          <p className="text-sm text-[#a3a3a3]">Real totals from our sample database (7 of 10 cities)</p>
        </div>
      </section>
    </main>
  );
}