---
"@microgram/ui": minor
---

AppShell を狭い幅 (md 未満) に対応した。サイドバーは隠れ、Header にハンバーガーボタンが出て、押すと左からドロワーで開く (scrim・Escape・項目の選択で閉じ、フォーカスはボタンに戻る)。`<Header>` を使っている利用側のコードは変えなくてよい。`<Header>` 以外を AppShell の header に渡している場合は、md 未満でサイドバーを開く手段がなくなるので、新しい `AppShellMenuButton` を置く。AppShell に open / onOpenChange (制御用)・drawerLabel、Header に menuLabel を追加した。md 未満でドロワーが開いている間はサイドバーが 2 つ描画される (固定 id と状態を持つ子に注意)。
