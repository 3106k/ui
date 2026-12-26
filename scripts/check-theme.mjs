// dist/theme.css を確かめる (名前を変えても build は通るため)。
// 1. 参照する --ui-* が dist/styles.css に実在する  2. styles.css の --ui-color-* / --ui-font-* が漏れなく出ている
// 3. 実際に Tailwind v4 でコンパイルして text-ui-muted などのクラスが生成される
import { execFileSync } from "node:child_process";
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const theme = readFileSync("dist/theme.css", "utf8");
const styles = readFileSync("dist/styles.css", "utf8");
const used = [...new Set([...theme.matchAll(/var\((--ui-[\w-]+)\)/g)].map((m) => m[1]))];
const defined = [...new Set([...styles.matchAll(/(--ui-(?:color-[\w-]+|font-(?:sans|mono))):/g)].map((m) => m[1]))];
const errors = [];
if (used.length === 0) errors.push("var(--ui-*) が 0 件");
if (!theme.includes("@theme inline")) errors.push("@theme inline が無い");
for (const v of used) if (!defined.includes(v)) errors.push(`styles.css に無い: ${v}`);
for (const v of defined) if (!used.includes(v)) errors.push(`theme.css から出ていない: ${v}`);

// 実コンパイル。dist 内に置くのは、"tailwindcss" を node_modules から解決させるため
const probe = resolve("dist/.theme-probe.css");
const classes = ["text-ui-muted", "bg-ui-surface", "border-ui-border", "text-ui-chart-1", "font-ui-mono"];
writeFileSync(
  probe,
  `@import "tailwindcss/utilities.css";\n@import "./theme.css";\n@source inline("${classes.join(" ")}");\n`,
);
try {
  const css = execFileSync("node_modules/.bin/tailwindcss", ["-i", probe], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
  for (const c of classes) if (!css.includes(`.${c}`)) errors.push(`クラスが生成されない: ${c}`);
  if (!css.includes("var(--ui-color-muted)")) errors.push("text-ui-muted が --ui-color-muted を参照していない");
} catch (e) {
  errors.push(`Tailwind のコンパイルに失敗: ${e.message}`);
} finally {
  rmSync(probe, { force: true });
}

if (errors.length) {
  console.error(errors.slice(0, 10).join("\n"));
  process.exit(1);
}
console.log(`theme.css OK (${used.length} vars, ${classes.length} classes compiled)`);
