// src/fonts.css の @import を展開し、woff2 を dist/fonts/ にコピーして dist/fonts.css を作る。
// url() は相対 (./fonts/x.woff2) なので、利用側のバンドラが解決してもしなくても動く。
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);
mkdirSync("dist/fonts", { recursive: true });

let out = "";
for (const [, spec] of readFileSync("src/fonts.css", "utf8").matchAll(/@import "([^"]+)";/g)) {
  const cssPath = require.resolve(spec);
  const css = readFileSync(cssPath, "utf8").replace(/url\(\.\/files\/([^)]+)\)/g, (_, f) => {
    copyFileSync(join(dirname(cssPath), "files", f), `dist/fonts/${f}`);
    return `url(./fonts/${f})`;
  });
  out += css;
  // OFL は再配布にライセンス文の同梱を求める
  copyFileSync(join(dirname(cssPath), "LICENSE"), `dist/fonts/LICENSE-${spec.split("/")[1]}`);
}
writeFileSync("dist/fonts.css", out);
console.log(`fonts.css OK (${out.match(/@font-face/g).length} faces)`);
