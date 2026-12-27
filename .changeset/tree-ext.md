---
"@microgram/ui": minor
---

Tree の拡張 (既存の API は変えない)。`TreeGroup` に `current` と `onSelect` (フォルダーを選べる。選ぶと閉じていれば開く。閉じるのは左の矢印のボタンと ←)。`TreeItem` に `endSlot` (右端の行数など)。`TreeGroup` / `TreeItem` に `actions` (`MenuItem` を渡すと操作メニュー。マウスは行の右端の「⋯」、キーボードは項目の上で Shift + F10 / ContextMenu キー) と `actionsLabel`。ボタン名は `UIProvider` の `messages.tree` (ja / en)。選択中・ホバーの地は項目から行に移った。

**型に影響する**: `UIMessages` に必須のキー `tree` (`actions` / `actionsUnlabeled`) が増えた。`UIMessages` を自前で組み立てて型を付けている利用側は、このキーを足す必要がある (`messages` に渡す `UIMessagesOverride` は部分指定のままで足りる)。
