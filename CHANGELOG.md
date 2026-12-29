# @microgram/ui

## 0.14.0

### Minor Changes

- 15228b3: 右から開くモーダルの Drawer と、フッターなどで使える DrawerClose を追加。
  `UIMessages` に省略可能な `drawer` グループを追加。

## 0.13.0

### Minor Changes

- afb31a7: `ToastProvider` に `errorTimeout` (ミリ秒) を追加。既定の `0` ではエラートーストを閉じるまで表示する。正の値を指定すると自動で閉じ、操作ボタン付きのエラーは少なくとも 10 秒表示する。

## 0.12.0

### Minor Changes

- a26b9c9: Splitter を追加。幅を変えられる縦の仕切り (`role="separator"`、`aria-valuenow` / `min` / `max`)。ドラッグと ← → (Shift で 5 倍)・Home / End・Enter かダブルクリックで標準に戻す。`value` / `onChange` / `min` / `max` で制御し、値の保存は利用側。`side` で動かすパネルが左か右かを選ぶ。
- caf4e8f: Toast に「元に戻す」などのボタンを 1 つ置けるようにした。`useToast()` の `success` / `error` の第 3 引数 `{ action: { label, onClick } }` (省くと今までどおり)。押すと `onClick` を呼んでトーストを閉じる。ボタンのある成功トーストは押す時間を取るため 10 秒残る (エラーは今までどおり閉じるまで)。`ToastAction` / `ToastOptions` 型を export。
- cd401fc: Toolbar / ToolbarButton / ToolbarIconButton / ToolbarSeparator を追加。横に並ぶ操作の束 (`role="toolbar"`)。Tab 1 回で入って 1 回で出て、← → で中を移り (端で回る)。区切りは飛ばす。`ToolbarButton` は `Button`、`ToolbarIconButton` は `IconButton` と同じ見た目で、`<Menu trigger={<ToolbarIconButton …/>}>` で Menu もツールバーの一員になる。`aria-label` は必須。
- 81fded1: Tree の拡張 (既存の API は変えない)。`TreeGroup` に `current` と `onSelect` (フォルダーを選べる。選ぶと閉じていれば開く。閉じるのは左の矢印のボタンと ←)。`TreeItem` に `endSlot` (右端の行数など)。`TreeGroup` / `TreeItem` に `actions` (`MenuItem` を渡すと操作メニュー。マウスは行の右端の「⋯」、キーボードは項目の上で Shift + F10 / ContextMenu キー) と `actionsLabel`。ボタン名は `UIProvider` の `messages.tree` (ja / en)。選択中・ホバーの地は項目から行に移った。
  
  **型に影響する**: `UIMessages` に必須のキー `tree` (`actions` / `actionsUnlabeled`) が増えた。`UIMessages` を自前で組み立てて型を付けている利用側は、このキーを足す必要がある (`messages` に渡す `UIMessagesOverride` は部分指定のままで足りる)。

## 0.11.0

### Minor Changes

- b55aa7a: Tree / TreeGroup / TreeItem を追加。フォルダー (件数・アイコン付き、入れ子可、`defaultOpen` か `open` / `onOpenChange`) の下に項目 (`href` / `render` のリンク、または `onClick`、`current` で選択中) が並ぶ WAI-ARIA の tree。Tab で 1 つだけ入り、↑↓ / → ← / Home / End / Enter / Space で操作する。`aria-label` は必須。

## 0.10.0

### Minor Changes

- 2d7ad39: micro-dp の画面を置き換える中で見つかった手直し。
  
  - Table: `<TableHead sticky="end">` / `<TableCell sticky="end">` で、横スクロールしても最後の列 (行の 3 点メニューなど) が右端に残る。地は不透明で、行のホバーにも追従する。`TableRow` は内部で名前付きの `ui:group/row` を使う (利用側の `group-hover` とは干渉しない)
  - Button / ButtonLink: `size` ("md" 既定 32px / "sm" 24px) を追加。IconButton の size と同じ高さ。`ButtonSize` 型を export
  - Collapsible: `fullWidth` (トリガーを幅いっぱいに。title は左寄せで残りの幅を取る)、`tone` ("primary" 既定 / "foreground")、`triggerClassName` を追加
  - Progress: `hideLabel` (label を見た目からは隠し、読み上げの名前には残す) を追加
  - **見た目が変わる**: Menu・Select・Combobox・Popover・Tooltip のポップアップとトリガーの間隔を 4〜6px から 8px に広げた (フォーカスリング 4px にポップアップが重なって見えていた)
- 6557121: micro-dp の画面の置き換えで足りなかった 3 つを足した。
    - `@microgram/ui/theme.css`: Tailwind v4 の利用側が `@import` するだけで、ui の色を `text-ui-muted`・`bg-ui-surface`・`border-ui-border`・`bg-ui-primary`・`text-ui-danger`・`text-ui-chart-1` などの自分のクラスで使える (文字・地・枠・primary・status・chart-1〜5、フォントは `font-ui-sans` / `font-ui-mono`)。値は `--ui-color-*` への inline 参照なのでダークにも追従する。
    - `EmptyState`: 表以外 (カードの中など) の空の状態。アイコン (任意)・見出し・説明・操作 (任意)。見た目は `TableEmpty` とそろえた。
    - `CodeBlock`: 複数行のコード (計測タグなど) を等幅で出し、コピーのボタンを付ける。コピーの動きと文言は `CopyField` と同じ (`messages.copyField`)。

## 0.9.0

### Minor Changes

- 665e7be: micro-dp の枠の置き換えで足りなかった 3 つを足した。
    - `Sidebar` に `collapsedBrand`: 畳んだ (`<AppShell collapsed>`、57px 幅の) ときの `brand` の代わり。小さいマークやアイコンだけの `<Menu>` の trigger を置く。省略すると今までどおり `brand` を先頭の要素ぶんだけ出す。ドロワーは畳まれないので `brand` のまま。
    - `MenuGroup` / `MenuGroupLabel`: Menu の中の項目のまとまりと、その見出し (小さく muted の文字。`role="group"` の名前になる)。`MenuRadioGroup` と並べて使える。
    - `MenuTrigger`: `<Menu trigger={…}>` に渡す、▾ 付きのボタン。`variant="secondary"` (既定。枠付き) か `"ghost"` (枠も地もない。ホバーと開いている間だけ地が出る)。`Button` / `ButtonLink` にも `variant="ghost"` を足した。

## 0.8.0

### Minor Changes

- f7859af: micro-dp の画面の置き換えで要るフォームと表示まわりの部品を足した。
    - 追加: `CopyField` (読み取り専用の値とコピーのボタン。押すと「コピーしました」を `role="status"` で知らせ、失敗したら「コピーできませんでした」。文言は `messages.copyField` で差し替え可。`copyLabel` でボタン名を直接指定)、`DescriptionList` (`items={[{ term, description }]}` の dl。広いと横に並び、狭いと 1 列に積む)。
    - 追加: チャート用の色トークン `--ui-color-chart-1`〜`--ui-color-chart-5` (`ui:bg-chart-1` などのユーティリティも出る。primary の濃淡 5 段、ライトとダーク。5 段とも地に 3:1 以上、隣り合う段は 1.25:1 以上。淡い段は名前や値を文字で添える)。
    - `required` の分担: `Field` は見出しの「*」(読み上げには出ない) を付けるだけ。入力の `required` / `aria-required` は、TextField / Textarea / DateField / Select / NumberField / Combobox の各部品が自分で付ける。
    - **見た目の変化**: `required` を渡している TextField・DateField・Textarea・NumberField・Combobox の見出しに「*」が付く (TextField・DateField・Textarea は元から `required` を受けていた)。見出しの文字が変わるので、テストで `getByLabelText("名前")` の完全一致で探している所は、「*」が入るため正規表現にする。
    - Button: `loading` (Spinner を出し、押せなくし、`aria-busy` を付ける。幅は変わらない。フォーカスは残る)。
    - Select: `hideLabel` (見出しを見た目だけ隠す。読み上げには残る)、`size="sm"` (高さ 24px。既定 `md` は 32px)。
    - Textarea: `mono` (等幅フォント)。`rows` は今までどおり。
    - Meter: `valueText` (「12,940 / 50,000」のように、% の代わりに右に出す文字。`aria-valuetext` にもなる)。
    - `UIMessages` に `copyField` (`copy` / `copyLabeled` / `copied` / `failed`) を足した。`UIMessages` を自前で組み立てて型を付けている利用側は、このキーを足す必要がある。
- 5b0d7fc: micro-dp の画面の置き換えで要る、ナビと一覧まわりの部品を足した。
  
  - `AppShell` に `collapsed` / `onCollapsedChange` を追加。md 以上でサイドバーを 56px の細い幅に畳める (省略すると内部で持つ。ドロワーは畳まれない)。畳むと brand は先頭の要素だけ、footer は隠れ、項目は icon だけになって名前は Tooltip に出る
  - 畳むボタン `AppShellCollapseButton` を追加。`<Header collapsible>` で左端に置ける (md 以上だけ出る。md 未満のハンバーガー `AppShellMenuButton` とは幅で出し分ける)。名前は messages の `appShell.toggleSidebar` (ja / en)
  - `SidebarItem` に `icon` を追加。通常は muted、ホバーで文字色、選択中で primary になる
  - `IconButton` を追加。アイコンだけの枠なしボタン (`aria-label` 必須、`size` は `md` 32px / `sm` 24px)
  - `Menu` に選択中の項目 `MenuRadioGroup` / `MenuRadioItem` を追加 (選ぶと閉じる)。`MenuLinkItem` を index から export
  - `Dialog` の `trigger` を省略可能に。`open` / `onOpenChange` だけで開閉できる (メニューの項目から確認を開くとき)
  - 見た目の変更 (既存の画面にも効く): `SidebarGroup` の見出しを、項目と同じ字下げの太字から、小さく色を落とし右に細い線を引いた見出しに変更。`TableRow` にホバーの地の色 (`surface-muted`) を追加
  - 畳んだサイドバーで icon の無い `SidebarItem` は、名前を省略 (truncate) して Tooltip に全文を出す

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
