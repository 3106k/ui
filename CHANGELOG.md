# @microgram/ui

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
