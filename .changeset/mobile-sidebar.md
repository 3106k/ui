---
"@microgram/ui": minor
---

AppShell を狭い幅 (md 未満) に対応した。サイドバーは隠れ、Header にハンバーガーボタンが出て、押すと左からドロワーで開く (scrim・Escape・項目の選択で閉じ、フォーカスはボタンに戻る)。利用側のコードは変えなくてよい。AppShell に open / onOpenChange (制御用)・drawerLabel、Header に menuLabel を追加した。
