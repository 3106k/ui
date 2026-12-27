---
"@microgram/ui": minor
---

Toolbar / ToolbarButton / ToolbarIconButton / ToolbarSeparator を追加。横に並ぶ操作の束 (`role="toolbar"`)。Tab 1 回で入って 1 回で出て、← → で中を移り (端で回る)。区切りは飛ばす。`ToolbarButton` は `Button`、`ToolbarIconButton` は `IconButton` と同じ見た目で、`<Menu trigger={<ToolbarIconButton …/>}>` で Menu もツールバーの一員になる。`aria-label` は必須。
