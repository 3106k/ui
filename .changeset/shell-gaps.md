---
"@microgram/ui": minor
---

micro-dp の枠の置き換えで足りなかった 3 つを足した。
  - `Sidebar` に `collapsedBrand`: 畳んだ (`<AppShell collapsed>`、57px 幅の) ときの `brand` の代わり。小さいマークやアイコンだけの `<Menu>` の trigger を置く。省略すると今までどおり `brand` を先頭の要素ぶんだけ出す。ドロワーは畳まれないので `brand` のまま。
  - `MenuGroup` / `MenuGroupLabel`: Menu の中の項目のまとまりと、その見出し (小さく muted の文字。`role="group"` の名前になる)。`MenuRadioGroup` と並べて使える。
  - `MenuTrigger`: `<Menu trigger={…}>` に渡す、▾ 付きのボタン。`variant="secondary"` (既定。枠付き) か `"ghost"` (枠も地もない。ホバーと開いている間だけ地が出る)。`Button` / `ButtonLink` にも `variant="ghost"` を足した。
