# @microgram/ui

## 0.4.0

### Minor Changes

- 37df575: Checkbox (単体・indeterminate 対応) と CheckboxGroup、RadioGroup (縦並び・項目ごとの補足文)、Switch、Textarea (行数は rows) を追加した。すべて Field と同じくラベル・補足文・エラー (aria-describedby / aria-invalid) を結びつける。
- b868249: Accordion / AccordionItem・Collapsible・Avatar・Progress・Meter を追加した。Accordion は既定で 1 つだけ開き、`multiple` で複数同時に開ける。見出しのレベルは AccordionItem の `headingLevel`。Meter は `tone` (success / warning / danger) で色を変える。
- 140250a: Alert / Card (CardHeader・CardTitle・CardBody・CardFooter) / Pagination (PaginationItem) / Spinner・Skeleton / Separator を追加した。Pagination のページ番号は `render` でルーターの Link に差し替えられ、省略するとボタンで動く。
- d22653c: Combobox (絞り込んで 1 つ選ぶ)・NumberField (増減ボタン・min / max / step・unit)・DateField (ネイティブの日付入力) を追加した。Field / TextField / Select と同じく label / description / error / name / disabled / className (外枠) を受け取る。
- d24fbca: Tabs (Tabs / TabsList / TabsTab / TabsPanel)・Menu (Menu / MenuItem / MenuLinkItem / MenuSeparator)・Tooltip・Popover を追加した。Menu の危険な項目は tone="danger"、リンクにする項目は MenuLinkItem に render で <a> やルーターの Link を渡す。

## 0.3.0

### Minor Changes

- 36fb36a: TextField (ラベル・補足文・エラー表示つきの入力欄)、Field、Select、Badge (success / warning / danger / info / neutral) を追加した。入力欄とセレクトのエラーは Base UI の Field が aria-invalid と aria-describedby で結びつける。
- c94d646: レイアウト部品を追加: AppShell, Sidebar (SidebarGroup / SidebarItem), Header (Breadcrumbs / BreadcrumbsItem), PageHeader。リンクは render プロップでルーターの Link に差し替えられる。狭い画面でのサイドバーの折りたたみは未対応。
- 692e662: Table (Table / TableHeader / TableBody / TableRow / TableHead / TableCell / TableCaption / TableEmpty) と、成功・エラーの 2 種を出す ToastProvider / useToast を追加した。Table は素の table 要素のスタイル付きで、並べ替えやページングは持たない。

## 0.2.0

### Minor Changes

- bde4571: デザイントークンを追加し、ダークモードに対応した。ライトの値は `@theme`、ダークは祖先要素の `data-theme="dark"` で同名の `--ui-*` 変数を上書きする。Button・Dialog の見た目を新しいトークン (本文 13px、角丸 4px/6px、影なし) に合わせた。Web フォントの配布は含まない。

## 0.1.0

### Minor Changes

- e90efac: 初回リリース。Button と Dialog (Base UI ベース) とデザイントークンの CSS を含む。
