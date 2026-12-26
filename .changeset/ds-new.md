---
"@microgram/ui": minor
---

micro-dp の画面の置き換えで足りなかった 3 つを足した。
  - `@microgram/ui/theme.css`: Tailwind v4 の利用側が `@import` するだけで、ui の色を `text-ui-muted`・`bg-ui-surface`・`border-ui-border`・`bg-ui-primary`・`text-ui-danger`・`text-ui-chart-1` などの自分のクラスで使える (文字・地・枠・primary・status・chart-1〜5、フォントは `font-ui-sans` / `font-ui-mono`)。値は `--ui-color-*` への inline 参照なのでダークにも追従する。
  - `EmptyState`: 表以外 (カードの中など) の空の状態。アイコン (任意)・見出し・説明・操作 (任意)。見た目は `TableEmpty` とそろえた。
  - `CodeBlock`: 複数行のコード (計測タグなど) を等幅で出し、コピーのボタンを付ける。コピーの動きと文言は `CopyField` と同じ (`messages.copyField`)。
