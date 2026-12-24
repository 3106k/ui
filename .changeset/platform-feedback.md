---
"@microgram/ui": minor
---

microgram-platform に当てて見つかった不具合を直し、リンク用の部品を足した。
- 追加: `TextLink` (本文中のリンク。primary 色・下線・focus-visible。`render` でルーターの Link に差し替え可)、`ButtonLink` (ボタンの見た目のリンク。role は link のまま。`variant`・`render`。無効にはできない)、型 `ButtonVariant`。
- Button: preflight なしの利用側で UA の border-style (outset) が出て 3D 枠に見えていたのを直した。全 variant で枠線の style・幅・色を明示 (primary / danger は border-0)。`box-sizing: border-box` も明示した。Toast の閉じるボタンの UA の背景・枠も直した。NumberField の増減ボタン・AppShellMenuButton は border の style を明示した (見た目は変わらない)。
- 寸法: preflight なしでは content-box になる要素に `box-sizing: border-box` を明示した。入力欄・セレクト・Textarea (NumberField の入力欄は増減ボタンより 2px 高かった)・Select/Combobox/Popover/Menu/Dialog のポップアップ・Checkbox/Radio (18px → 16px)・Switch (42×26px → 36×20px)・`<a>` の ButtonLink。**見た目の変化**: TextField・DateField・Combobox などの高さが 34〜36px から 32px にそろう。
- NumberField: `format` (Intl.NumberFormat のオプション。桁区切りを外すなら `{ useGrouping: false }`) を通せるようにした。
- Spinner: `role` などの props を上書きできるようにした (role="status" は既定値)。
- Alert: `toneLabel=""` のとき、読み上げ用に ": " だけが残らないようにした。
- Select: ポップアップを開くと Base UI が `<style>` を差し込み、`style-src 'self'` の CSP で拒否されていたのを直した (`disableStyleElements` を有効にした。Select の中では外側の CSPProvider の設定は効かないが、`<style>` を出さないので nonce は不要)。
- README: CSP の節と、Vite の `assetsInlineLimit` で fonts.css の woff2 が data: URI になる問題の回避策を追記。
破壊的変更なし。ただし見た目の寸法が変わる (上の「寸法」)。
