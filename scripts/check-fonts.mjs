// dist/fonts.css の url() 書き換えが壊れていないか確かめる (壊れても build は通るため)。
import { existsSync, readdirSync, readFileSync } from "node:fs";

const css = readFileSync("dist/fonts.css", "utf8");
const urls = [...css.matchAll(/url\(([^)]+)\)/g)].map((m) => m[1]);
const errors = [];
if (!/@font-face/.test(css)) errors.push("@font-face が 0 件");
if (urls.length === 0) errors.push("url() が 0 件");
if (css.includes("./files/")) errors.push("./files/ が残っている");
for (const u of urls) {
  if (!u.startsWith("./fonts/")) errors.push(`./fonts/ で始まらない: ${u}`);
  else if (!existsSync(`dist/${u.slice(2)}`)) errors.push(`ファイルが無い: ${u}`);
}
const licenses = readdirSync("dist/fonts").filter((f) => f.startsWith("LICENSE-"));
if (licenses.length !== 3) errors.push(`LICENSE-* が ${licenses.length} 個 (3 個のはず)`);
if (errors.length) {
  console.error(errors.slice(0, 10).join("\n"));
  process.exit(1);
}
console.log(`fonts.css OK (${urls.length} urls, ${licenses.length} licenses)`);
