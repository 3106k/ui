---
"@microgram/ui": minor
---

micro-dp の画面を置き換える中で見つかった手直し。

- Table: `<TableHead sticky="end">` / `<TableCell sticky="end">` で、横スクロールしても最後の列 (行の 3 点メニューなど) が右端に残る。地は不透明で、行のホバーにも追従する。`TableRow` は内部で名前付きの `ui:group/row` を使う (利用側の `group-hover` とは干渉しない)
- Button / ButtonLink: `size` ("md" 既定 32px / "sm" 24px) を追加。IconButton の size と同じ高さ。`ButtonSize` 型を export
- Collapsible: `fullWidth` (トリガーを幅いっぱいに。title は左寄せで残りの幅を取る)、`tone` ("primary" 既定 / "foreground")、`triggerClassName` を追加
- Progress: `hideLabel` (label を見た目からは隠し、読み上げの名前には残す) を追加
- **見た目が変わる**: Menu・Select・Combobox・Popover・Tooltip のポップアップとトリガーの間隔を 4〜6px から 8px に広げた (フォーカスリング 4px にポップアップが重なって見えていた)
