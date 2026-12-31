const fs = require("fs");
const files = {};
function put(file, find, replace) {
  files[file] ??= fs.readFileSync(file, "utf8").replace(/\r/g, "");
  if (!files[file].includes(find)) throw new Error("Not found in " + file + ": " + find);
  files[file] = files[file].replace(find, () => replace);
}

const p = "app/dashboard/page.tsx";
put(p, "import ResultTable", 'import Actions from "./Actions";\nimport ResultTable');
put(p, "type Result = { sql: string;", "type Result = { question: string; sql: string;");
put(p, "setResult(data);", "setResult({ ...data, question: q });");
put(p, "<ResultTable rows={result.rows} />",
  "<ResultTable rows={result.rows} />\n              <Actions question={result.question} rows={result.rows} />");

const t = "app/dashboard/Tabs.tsx";
put(t, "import evalResult", 'import { readFavourites } from "./Actions";\nimport evalResult');
put(t, '<h2 className="mb-2 font-bold">History</h2>', [
  '<h2 className="mb-2 font-bold">Favourites</h2>',
  "        {readFavourites().length === 0 && <p>No favourites yet.</p>}",
  "        {readFavourites().map((q) => (",
  '          <button key={q} onClick={() => onPick(q)} className="zoom-history block py-1 text-left hover:underline">★ {q}</button>',
  "        ))}",
  '        <h2 className="mt-4 mb-2 font-bold">History</h2>',
].join("\n"));

for (const [file, text] of Object.entries(files)) fs.writeFileSync(file, text);
console.log("Done");