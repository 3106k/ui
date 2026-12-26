// dist/theme.css が参照する --ui-* が、dist/styles.css に実在するか確かめる (名前を変えても build は通るため)。
import { readFileSync } from "node:fs";

const theme = readFileSync("dist/theme.css", "utf8");
const styles = readFileSync("dist/styles.css", "utf8");
const used = [...new Set([...theme.matchAll(/var\((--ui-[\w-]+)\)/g)].map((m) => m[1]))];
const errors = [];
if (used.length === 0) errors.push("var(--ui-*) が 0 件");
if (!theme.includes("@theme inline")) errors.push("@theme inline が無い");
for (const v of used) if (!styles.includes(`${v}:`)) errors.push(`styles.css に無い: ${v}`);
if (errors.length) {
  console.error(errors.slice(0, 10).join("\n"));
  process.exit(1);
}
console.log(`theme.css OK (${used.length} vars)`);
