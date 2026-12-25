---
"@microgram/ui": minor
---

micro-dp の画面の置き換えで要るフォームと表示まわりの部品を足した。
  - 追加: `CopyField` (読み取り専用の値とコピーのボタン。押すと「コピーしました」を `role="status"` で知らせ、失敗したら「コピーできませんでした」。文言は `messages.copyField` で差し替え可。`copyLabel` でボタン名を直接指定)、`DescriptionList` (`items={[{ term, description }]}` の dl。広いと横に並び、狭いと 1 列に積む)。
  - 追加: チャート用の色トークン `--ui-color-chart-1`〜`--ui-color-chart-5` (`ui:bg-chart-1` などのユーティリティも出る。primary の濃淡 5 段、ライトとダーク。5 段とも地に 3:1 以上、隣り合う段は 1.25:1 以上。淡い段は名前や値を文字で添える)。
  - Field / TextField / Textarea / DateField / Select / NumberField / Combobox: `required` で見出しに「*」(読み上げには出ない) が付き、入力に `required` と `aria-required` が付く。**見た目の変化**: NumberField・Combobox の `required` を渡している所に「*」が付く。テストで見出しを `getByLabelText("名前")` の完全一致で探している所は、「*」が見出しの文字に入るため正規表現にする。
  - Button: `loading` (Spinner を出し、押せなくし、`aria-busy` を付ける。幅は変わらない。フォーカスは残る)。
  - Select: `hideLabel` (見出しを見た目だけ隠す。読み上げには残る)、`size="sm"` (高さ 24px。既定 `md` は 32px)。
  - Textarea: `mono` (等幅フォント)。`rows` は今までどおり。
  - Meter: `valueText` (「12,940 / 50,000」のように、% の代わりに右に出す文字。`aria-valuetext` にもなる)。
  - `UIMessages` に `copyField` (`copy` / `copyLabeled` / `copied` / `failed`) を足した。`UIMessages` を自前で組み立てて型を付けている利用側は、このキーを足す必要がある。
