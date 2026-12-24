import { defineConfig } from "tsdown";

export default defineConfig({
  entry: ["src/index.ts"],
  format: "esm",
  platform: "neutral",
  dts: true,
  // ファイル構成を保って出す。tree-shaking と各ファイル先頭の "use client" を残すため。
  unbundle: true,
  // 依存 (@base-ui/react) と peer (react) は束ねない
  deps: { neverBundle: [/^react/, /^@base-ui\//] },
});
