---
"@microgram/ui": minor
---

microgram-platform に当てて見つかった不具合を直し、リンク用の部品を足した。
- Button: preflight なしの利用側で UA の border-style (outset) が出て 3D 枠に見えていたのを直した。全 variant で枠線の style・幅・色を明示 (primary / danger は border-0)。同じ問題があった NumberField の増減ボタン・AppShellMenuButton・Toast の閉じるボタン (UA の背景・枠) も直した。
- 追加: `TextLink` (本文中のリンク。primary 色・下線・focus-visible。`render` でルーターの Link に差し替え可)、`ButtonLink` (ボタンの見た目のリンク。role は link のまま。`variant`・`render`)、型 `ButtonVariant`。
- NumberField: 入力欄が増減ボタンより 2px 高かったのを直した (入力欄・セレクト・Textarea の共通クラスに `box-sizing: border-box` を明示。TextField などの高さが preflight なしでも 32px になる)。`format` (Intl.NumberFormat のオプション。桁区切りを外すなら `{ useGrouping: false }`) を通せるようにした。
- Spinner: `role` などの props を上書きできるようにした (role="status" は既定値)。
- Alert: `toneLabel=""` のとき、読み上げ用に ": " だけが残らないようにした。
- README: Vite の `assetsInlineLimit` で fonts.css の woff2 が data: URI になり CSP の `font-src` に拒否される問題の回避策を Fonts の節に追記。
破壊的変更なし。
- Select: ポップアップを開くと Base UI が `<style>` を差し込み、`style-src 'self'` の CSP で拒否されていたのを直した (`disableStyleElements` を有効にし、同じ CSS を styles.css に入れた)。README に CSP の節を追記。
