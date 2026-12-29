# @microgram/ui

React design system for microgram admin UIs. Built on [Base UI](https://base-ui.com) (behavior & accessibility) with Tailwind CSS v4 styles shipped as precompiled CSS.

- Storybook: https://3106k.github.io/ui/

## Usage

```sh
pnpm add @microgram/ui
```

```tsx
import "@microgram/ui/styles.css";
import { Button, Dialog, DialogClose } from "@microgram/ui";
```

The consuming app does not need Tailwind. Theme tokens are CSS variables (`--ui-color-primary`, …) and can be overridden on `:root`.

### Dark mode

Set `data-theme="dark"` on `<html>` to switch to dark; without it the UI is light. Put it on `<html>` only: Dialog is portaled to `<body>`, so dark on any other element would leave dialogs and backdrops light. Dark for just a part of the page, and nesting (`data-theme="light"` inside dark), are not supported. Tokens are overridden per theme, so no extra CSS is needed. The `dark:` variant (`ui:dark:*`) follows the same attribute.

Overriding tokens: write light overrides on `:root` and dark overrides on `[data-theme="dark"]` (same `--ui-*` names), both **after** the library CSS and **outside** any `@layer`. `:root` and `[data-theme="dark"]` have equal specificity and the library's dark block is unlayered, so source order decides (a `:root` override would also win in dark unless the dark one comes after it).

Tooltip is a visual hint only and is not announced by screen readers. Give icon-only buttons an `aria-label`.

### Using the tokens with your own Tailwind v4 (`theme.css`)

If your app uses Tailwind v4, import `theme.css` after `styles.css` and use the tokens as ordinary utilities. No `var(--ui-color-*)` needed, and dark mode (`data-theme="dark"`) and token overrides are followed automatically (the values are `inline` references to `--ui-color-*`).

```css
@import "tailwindcss";
@import "@microgram/ui/styles.css";
@import "@microgram/ui/theme.css";
```

```tsx
<p className="text-ui-muted">…</p>
<div className="bg-ui-surface border border-ui-border">…</div>
```

Every color token has a `ui-` name (use it with `text-`, `bg-`, `border-`, `fill-`, `stroke-`, `ring-`, … as usual):

| Group   | Names (`ui-…`)                                                                                             |
| ------- | ---------------------------------------------------------------------------------------------------------- |
| Text    | `foreground`, `muted`, `primary-foreground`, `danger-foreground`                                           |
| Surface | `background`, `surface`, `surface-muted`, `sidebar`, `scrim`                                               |
| Border  | `border` (e.g. `border-ui-border`, `divide-ui-border`)                                                     |
| Primary | `primary`, `primary-subtle`                                                                                |
| Status  | `danger`, `danger-subtle`, `success`, `success-subtle`, `warning`, `warning-subtle`, `info`, `info-subtle` |
| Chart   | `chart-1` … `chart-5` (1 darkest in light mode)                                                            |

Fonts: `font-ui-sans`, `font-ui-mono`. Spacing, radius and text sizes are not exported; use your own Tailwind scale. `warning` is for icons and backgrounds only, not text.

### Drawer

```tsx
import { Button, Drawer, DrawerClose } from "@microgram/ui";

<Drawer
  trigger={<Button>View history</Button>}
  title="Update history"
  description="Changes to this record."
  footer={<DrawerClose render={<Button variant="secondary" />}>Done</DrawerClose>}
>
  <RecordHistory />
</Drawer>;
```

Drawer opens from the right, at 30rem wide from 640px up and full width below 640px. The body scrolls between the header and footer. Close it with ×, Escape, or a click on the backdrop. Focus returns to the element that opened it. Use `open` / `onOpenChange` for controlled state. The × button takes its accessible name from `closeLabel`, then `messages.drawer.close` from `UIProvider`, then the locale dictionary.

Toasts at the edge of the screen may overlap the Drawer footer.

### EmptyState and CodeBlock

```tsx
import { Button, CodeBlock, EmptyState } from "@microgram/ui";

// empty state outside a table (inside a table use TableEmpty). icon / description / action are optional
<EmptyState icon={<MyIcon />} title="No tags yet" description="Create one to see it here." action={<Button>Create tag</Button>} />

// multi-line code in monospace with a copy button. Long lines scroll sideways (or `wrap`)
<CodeBlock label="Tracking tag">{snippet}</CodeBlock>
```

`CodeBlock` copies like `CopyField` and reuses its text (`messages.copyField`: copy / copied / failed). The code area is focusable so a keyboard user can scroll it. `label` names the code area (default "コード" / "Code", `messages.codeBlock.code`) and the copy button ("Copy {label}"); `copyLabel` overrides the button name.

### Tree

```tsx
import { Tree, TreeGroup, TreeItem } from "@microgram/ui";

<Tree aria-label="Datasets">
  <TreeGroup label="Imports" count={2} icon={<FolderIcon />} defaultOpen>
    <TreeItem href="/datasets/orders" current>
      orders
    </TreeItem>
    <TreeItem render={<Link to="/datasets/users" />}>users</TreeItem>
    <TreeItem onClick={select}>products</TreeItem>
  </TreeGroup>
</Tree>;
```

A WAI-ARIA tree (`role="tree"`, one tab stop, roving tabindex). `aria-label` is required. `TreeGroup` takes `label`, `count` (right edge), `icon`, and `defaultOpen` or `open` / `onOpenChange`; groups can nest, and closed groups do not render their children. `TreeItem` is a link with `href` or `render`, otherwise a button with `onClick`; `current` marks the selected one (`aria-current="page"`, styled like `SidebarItem`). Keys: ↑ ↓ move, → opens (or moves to the first child), ← closes (or moves to the parent), Home / End, Enter / Space toggle a group or activate an item. Locale messages are used only for the actions button (`messages.tree`).

**Selecting folders, right-edge content, actions.** `TreeGroup` takes `current` (same look as a selected `TreeItem`) and `onSelect`: with `onSelect` the folder name selects (click, Enter / Space) and also opens it if closed (so screen-reader users can reach the children); closing is the separate chevron button on the left and ←. `TreeItem` takes `endSlot` (short right-edge text such as a row count; it is part of the item's name, so keep controls out of it). Both take `actions` (`<MenuItem>` / `<MenuSeparator>` children, see `Menu`) and optional `actionsLabel`: a "⋯" button appears at the right edge on hover (always on touch devices) and opens the menu. A `role="tree"` cannot contain buttons, so that button is mouse-only (`aria-hidden`, not a tab stop); keyboard users press Shift + F10 (or the ContextMenu key) on the item, and focus returns to the item when the menu closes. The menu item carries `aria-haspopup="menu"` and `aria-keyshortcuts`; for touch screen-reader users (no physical keyboard) also offer the same operations elsewhere, e.g. in a toolbar acting on the selected item. The button's name (`messages.tree.actions`, `{label}` is the item name) is "{label}の操作" / "Actions for {label}".

### Splitter

```tsx
import { Splitter } from "@microgram/ui";

const [width, setWidth] = useState(264); // persist it yourself (cookie, localStorage, ...)

<div style={{ display: "flex" }}>
  <aside id="left" style={{ width, flexShrink: 0 }}>
    ...
  </aside>
  <Splitter
    aria-label="Left panel width"
    aria-controls="left"
    value={width}
    onChange={setWidth}
    min={200}
    max={400}
    defaultValue={264}
  />
  <main style={{ flex: 1, minWidth: 0 }}>...</main>
</div>;
```

A vertical `role="separator"` between two panes; it is controlled (`value` is the width in px of the pane it moves, `onChange` gets the value clamped to `min`..`max`, storing it is up to you; an out-of-range `value` is shown clamped). `side` is `"start"` (default, pane on the left: dragging right widens it) or `"end"` (pane on the right: dragging left widens it). `aria-label` is required. Keys: ← → resize by `step` (default 16px, Shift ×5; direction follows `side`), Home / End jump to `min` / `max`, Enter or double-click resets to `defaultValue` (if given). Exposes `aria-valuenow` / `aria-valuemin` / `aria-valuemax`. The handle is 11px wide with a 1px line (negative margins, so layout stays 1px). No locale messages are used.

### Toolbar

```tsx
import { Menu, MenuItem, Toolbar, ToolbarButton, ToolbarIconButton, ToolbarSeparator } from "@microgram/ui";

<Toolbar aria-label="Cell actions">
  <ToolbarButton variant="primary" size="sm" onClick={run}>
    Run
  </ToolbarButton>
  <ToolbarSeparator />
  <ToolbarIconButton size="sm" aria-label="Move up" onClick={up}>
    ↑
  </ToolbarIconButton>
  <Menu
    trigger={
      <ToolbarIconButton size="sm" aria-label="More">
        ⋯
      </ToolbarIconButton>
    }
  >
    <MenuItem onClick={duplicate}>Duplicate</MenuItem>
  </Menu>
</Toolbar>;
```

A horizontal `role="toolbar"`: one tab stop (Tab enters, the next Tab leaves, and re-entering lands on the last focused control). ← → move between controls (wrapping at the ends); separators are skipped and disabled controls stay focusable. `aria-label` is required. Put controls inside as `ToolbarButton` (same `variant` / `size` as `Button`, default `secondary`) or `ToolbarIconButton` (same as `IconButton`, `aria-label` required); a plain `Button` is just a tab stop, not part of the arrow-key group. A `Menu` joins by passing a `ToolbarButton` / `ToolbarIconButton` as its `trigger`. No locale messages are used.

### Toast

```tsx
import { ToastProvider, useToast } from "@microgram/ui";

// Put ToastProvider once at the app root (inside UIProvider); useToast works only below it.
<ToastProvider>
  <App />
</ToastProvider>;

// inside a component under the provider
const toast = useToast();
toast.success("Cell deleted"); // title, description?, options?
toast.success("Cell deleted", undefined, { action: { label: "Undo", onClick: restore } });
toast.error("Could not save", "Network error", { action: { label: "Retry", onClick: save } });
```

`success` disappears after 5 seconds. Set `errorTimeout` on `ToastProvider` to auto-dismiss errors after that many milliseconds. The default is `0`, which keeps errors visible until closed.

`options.action` puts one button on the toast. Pass `label` in your own language. Clicking it calls `onClick` once and closes the toast. A success toast with an action stays for 10 seconds. An error toast with an action and a positive `errorTimeout` stays for at least 10 seconds. Hover and focus pause the timer. Tab reaches the action, then the close button.

### Fonts

```tsx
import "@microgram/ui/fonts.css";
```

Bundles Inter (`--ui-font-sans`), Noto Sans JP and JetBrains Mono (`--ui-font-mono`) as variable woff2 (weight axis only, `font-display: swap`). The files are split by `unicode-range`, so the browser downloads only the subsets for characters actually used. `url()` is relative to `fonts.css`, so Vite and Next.js (Turbopack and webpack) resolve every url, and plain static hosting works. It is a separate entry from `styles.css`: skip it to provide your own fonts (the tokens fall back to `Inter` / `Noto Sans JP` / `JetBrains Mono` by plain name, then system fonts).

**CSP and Vite.** Vite inlines assets under `build.assetsInlineLimit` (4 KiB by default) as `data:` URIs, so the small woff2 subsets in `fonts.css` become `data:font/woff2;...` and are blocked by an app whose CSP narrows `font-src` (e.g. `font-src 'self'`). Keep fonts as files:

```ts
// vite.config.ts
export default defineConfig({
  build: {
    // never inline .woff2; undefined = Vite's default rule for everything else
    assetsInlineLimit: (file) => (file.endsWith(".woff2") ? false : undefined),
  },
});
```

Font licenses (the package is `MIT AND OFL-1.1`; the font files are OFL-1.1, license texts in `dist/fonts/LICENSE-*`): Inter (© The Inter Project Authors), Noto Sans JP (© The Noto Project Authors) and JetBrains Mono (© JetBrains s.r.o.) are licensed under the [SIL Open Font License 1.1](https://openfontlicense.org), repackaged by [Fontsource](https://fontsource.org).

Requires React 18.3+ or 19.

### CSP

Works under a strict CSP: `style-src 'self'` (no `'unsafe-inline'`) is fine. The only Base UI part this library uses that injects a `<style>` is the `Select` popup (the scrollbar-hiding CSS); `Select` turns that off (`CSPProvider disableStyleElements`). That CSS only matters for `alignItemWithTrigger` / scroll arrows, which `Select` does not use, so nothing is lost. Inside `Select`, settings of an outer `CSPProvider` (e.g. `nonce`) do not apply; `Select` emits no `<style>`, so no nonce is needed. Combobox, Menu, Popover, Dialog, Tooltip, Toast etc. inject no `<style>`. `style=""` attributes are a separate matter (`style-src-attr`, which `style-src` also covers). Setting a style from client-side JavaScript (React's `element.style`, e.g. a Progress indicator's width) is not blocked by CSP. Only a `style="..."` attribute in server-rendered HTML (SSR) is: either allow `'unsafe-inline'` in `style-src-attr` (or use `style-src-elem` instead of `style-src`), or render those components only on the client (see Base UI's CSP docs, "Inline style attributes"). Fonts need `font-src 'self'` (see the Vite note above).

### AppShell on small screens

Below `md` (48rem) the sidebar is hidden and `<Header>` shows a hamburger button that opens it as a left drawer (Escape, scrim click, or selecting a `SidebarItem` closes it; focus returns to the button). State is uncontrolled; pass `open` / `onOpenChange` to control it. If you pass something other than `<Header>` as `header`, place `<AppShellMenuButton />` in it, otherwise there is no way to open the sidebar on small screens.

While the drawer is open below `md`, the `sidebar` is rendered twice (the `md` column is only hidden with CSS). Avoid fixed `id`s and children that hold state (e.g. a form being typed into) inside the sidebar.

### Text and locale (`UIProvider`)

Built-in text (accessible names, button names, default messages such as "閉じる" or "該当する候補がありません") is Japanese by default. Wrap the app in `UIProvider` to switch language or override individual strings. Without a provider nothing changes: everything stays Japanese.

```tsx
import { en, UIProvider, type UIMessages } from "@microgram/ui";

<UIProvider locale="en">…</UIProvider>

// override a few strings on top of the dictionary (partial; grouped per component)
<UIProvider locale="en" messages={{ toast: { close: "Dismiss" }, combobox: { trigger: "Open {label}" } }}>…</UIProvider>
```

- Placement: put `UIProvider` outermost, outside `ToastProvider` and `AppShell`, so portaled UI (toasts, drawer, popovers) reads it too.
- `locale`: `"ja"` or `"en"` picks a bundled dictionary (`ja` / `en` are also exported, typed as `UIMessages`). The dictionary is chosen by the language part, case-insensitively (`"en-US"`, `"EN_us"` → `en`); an unknown language falls back to `ja`, so bring your own strings with `messages`.
- `locale` is passed to the `Intl` number formatting of `Progress`, `Meter` and `NumberField` only when you set it (a component's own `locale` prop wins). Without `locale` (or without a provider) `Intl` gets `undefined`, so number formatting stays the browser default and you can change only the text. An invalid tag (e.g. `""`) is not passed to `Intl`.
- `messages`: a partial `UIMessages` laid over the dictionary. Keys are grouped per component (`toast.close`, `numberField.increment`, …). `undefined` / `null` values are ignored. `{label}` in `combobox.trigger` is replaced by the field's label. Define it as a constant outside the component or wrap it in `useMemo`: a new object each render re-renders everything below.
- Nesting: an inner `UIProvider` without `locale` inherits the parent's locale and resolved messages, and `messages` is laid over them. Setting `locale` switches to that dictionary (the parent's `messages` are not carried over).
- Priority: component props (`closeLabel`, `label`, `emptyText`, …) > `messages` > the `locale` dictionary > `ja`.
- Prop naming: read-aloud text and button names are `xxxLabel` (`closeLabel`, `incrementLabel`, `indeterminateLabel`, `toneLabel`, …), visible sentences are `xxxText` (`emptyText`).
- Not translated: your own content, and the developer-only `console.warn` in `CheckboxGroup`.
