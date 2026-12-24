// バンドラが "use client" を落とすと RSC (Next.js App Router など) の利用側で壊れる。ビルド成果物を確かめる。
import { readdirSync, readFileSync } from "node:fs";

const files = readdirSync("dist", { recursive: true }).filter((f) => /\/[A-Z]\w*\.js$/.test(f));
const missing = files.filter((f) => !readFileSync(`dist/${f}`, "utf8").startsWith('"use client"'));
if (files.length === 0 || missing.length) {
  console.error(files.length ? `"use client" がない: ${missing.join(", ")}` : "コンポーネントの .js が見つからない");
  process.exit(1);
}
console.log(`"use client" OK (${files.length} files)`);
