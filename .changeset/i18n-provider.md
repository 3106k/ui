---
"@microgram/ui": minor
---

部品に埋め込まれた文言を差し替えられるようにした。`UIProvider` を足し、`locale` ("ja" 既定 / "en") で同梱辞書を切り替え、`messages` で一部だけ上書きできる (優先順位: 部品の props > messages > locale の辞書 > ja)。Provider が無いときは今までどおり日本語。入れ子では locale を省くと親を引き継ぐ。`UIMessages` の型と辞書 `ja` / `en` を export する。locale は Progress / Meter / NumberField の数値整形 (Intl) にも渡る。props で変えられなかった文言も差し替え可能にした: ToastProvider に viewportLabel・closeLabel、Progress に indeterminateLabel、NumberField に roleDescriptionLabel・locale。既存の props の名前は変えていない (破壊的変更なし)。
