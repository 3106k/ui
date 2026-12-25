---
"@microgram/ui": minor
---

micro-dp の画面の置き換えで要る、ナビと一覧まわりの部品を足した。

- `AppShell` に `collapsed` / `onCollapsedChange` を追加。md 以上でサイドバーを 56px の細い幅に畳める (省略すると内部で持つ。ドロワーは畳まれない)。畳むと brand は先頭の要素だけ、footer は隠れ、項目は icon だけになって名前は Tooltip に出る
- 畳むボタン `AppShellCollapseButton` を追加。`<Header collapsible>` で左端に置ける (md 以上だけ出る。md 未満のハンバーガー `AppShellMenuButton` とは幅で出し分ける)。名前は messages の `appShell.toggleSidebar` (ja / en)
- `SidebarItem` に `icon` を追加。通常は muted、ホバーで文字色、選択中で primary になる
- `IconButton` を追加。アイコンだけの枠なしボタン (`aria-label` 必須、`size` は `md` 32px / `sm` 24px)
- `Menu` に選択中の項目 `MenuRadioGroup` / `MenuRadioItem` を追加 (選ぶと閉じる)。`MenuLinkItem` を index から export
- `Dialog` の `trigger` を省略可能に。`open` / `onOpenChange` だけで開閉できる (メニューの項目から確認を開くとき)
- 見た目の変更 (既存の画面にも効く): `SidebarGroup` の見出しを、項目と同じ字下げの太字から、小さく色を落とし右に細い線を引いた見出しに変更。`TableRow` にホバーの地の色 (`surface-muted`) を追加
- 畳んだサイドバーで icon の無い `SidebarItem` は、名前を省略 (truncate) して Tooltip に全文を出す
