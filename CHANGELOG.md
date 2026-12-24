# @microgram/ui

## 0.7.0

### Minor Changes

- f5d55cb: microgram-platform に当てて見つかった不具合を直し、リンク用の部品を足した。
  - 追加: `TextLink` (本文中のリンク。primary 色・下線・focus-visible。`render` でルーターの Link に差し替え可)、`ButtonLink` (ボタンの見た目のリンク。role は link のまま。`variant`・`render`。無効にはできない)、型 `ButtonVariant`。
  - Button: preflight なしの利用側で UA の border-style (outset) が出て 3D 枠に見えていたのを直した。全 variant で枠線の style・幅・色を明示 (primary / danger は border-0)。`box-sizing: border-box` も明示した。Toast の閉じるボタンの UA の背景・枠も直した。NumberField の増減ボタン・AppShellMenuButton は border の style を明示した (見た目は変わらない)。
  - 寸法: preflight なしでは content-box になる要素に `box-sizing: border-box` を明示した。入力欄・セレクト・Textarea (NumberField の入力欄は増減ボタンより 2px 高かった)・Select/Combobox/Popover/Menu/Dialog のポップアップ・Checkbox/Radio (18px → 16px)・Switch (42×26px → 36×20px)・`<a>` の ButtonLink。**見た目の変化**: TextField・DateField・Combobox などの高さが 34〜36px から 32px にそろう。
  - NumberField: `format` (Intl.NumberFormat のオプション。桁区切りを外すなら `{ useGrouping: false }`) を通せるようにした。
  - Spinner: `role` などの props を上書きできるようにした (role="status" は既定値)。
  - Alert: `toneLabel=""` のとき、読み上げ用に ": " だけが残らないようにした。
  - Select: ポップアップを開くと Base UI が `<style>` を差し込み、`style-src 'self'` の CSP で拒否されていたのを直した (`disableStyleElements` を有効にした。Select の中では外側の CSPProvider の設定は効かないが、`<style>` を出さないので nonce は不要)。
  - README: CSP の節と、Vite の `assetsInlineLimit` で fonts.css の woff2 が data: URI になる問題の回避策を追記。
  破壊的変更なし。ただし見た目の寸法が変わる (上の「寸法」)。

## 0.6.0

### Minor Changes

- a23b7bb: 部品に埋め込まれた文言を差し替えられるようにした。`UIProvider` を足し、`locale` ("ja" 既定 / "en") で同梱辞書を切り替え、`messages` で一部だけ上書きできる (優先順位: 部品の props > messages > locale の辞書 > ja)。Provider が無いときは今までどおり日本語。入れ子では locale を省くと親を引き継ぐ。`UIMessages` の型と辞書 `ja` / `en` を export する。locale は Progress / Meter / NumberField の数値整形 (Intl) にも渡る。props で変えられなかった文言も差し替え可能にした: ToastProvider に viewportLabel・closeLabel、Progress に indeterminateLabel、NumberField に roleDescriptionLabel・locale。既存の props の名前は変えていない (破壊的変更なし)。

## 0.5.0

### Minor Changes

- 642989b: Inter・Noto Sans JP・JetBrains Mono (可変 woff2・OFL) を内包し、`@microgram/ui/fonts.css` を追加。`--ui-font-sans` / `--ui-font-mono` の先頭を `Inter Variable` / `JetBrains Mono Variable` などの読み込むファミリ名に変更 (素の名前も後ろに残す)。
- 98e92d1: AppShell を狭い幅 (md 未満) に対応した。サイドバーは隠れ、Header にハンバーガーボタンが出て、押すと左からドロワーで開く (scrim・Escape・項目の選択で閉じ、フォーカスはボタンに戻る)。`<Header>` を使っている利用側のコードは変えなくてよい。`<Header>` 以外を AppShell の header に渡している場合は、md 未満でサイドバーを開く手段がなくなるので、新しい `AppShellMenuButton` を置く。AppShell に open / onOpenChange (制御用)・drawerLabel、Header に menuLabel を追加した。md 未満でドロワーが開いている間はサイドバーが 2 つ描画される (固定 id と状態を持つ子に注意)。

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
