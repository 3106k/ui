# @microgram/ui

## 0.2.0

### Minor Changes

- bde4571: デザイントークンを追加し、ダークモードに対応した。ライトの値は `@theme`、ダークは祖先要素の `data-theme="dark"` で同名の `--ui-*` 変数を上書きする。Button・Dialog の見た目を新しいトークン (本文 13px、角丸 4px/6px、影なし) に合わせた。Web フォントの配布は含まない。

## 0.1.0

### Minor Changes

- e90efac: 初回リリース。Button と Dialog (Base UI ベース) とデザイントークンの CSS を含む。
