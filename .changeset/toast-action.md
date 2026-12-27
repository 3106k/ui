---
"@microgram/ui": minor
---

Toast に「元に戻す」などのボタンを 1 つ置けるようにした。`useToast()` の `success` / `error` の第 3 引数 `{ action: { label, onClick } }` (省くと今までどおり)。押すと `onClick` を呼んでトーストを閉じる。ボタンのある成功トーストは押す時間を取るため 10 秒残る (エラーは今までどおり閉じるまで)。`ToastAction` / `ToastOptions` 型を export。
