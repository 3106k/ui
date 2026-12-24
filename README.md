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

### Fonts

```tsx
import "@microgram/ui/fonts.css";
```

Bundles Inter (`--ui-font-sans`), Noto Sans JP and JetBrains Mono (`--ui-font-mono`) as variable woff2 (weight axis only, `font-display: swap`). The files are split by `unicode-range`, so the browser downloads only the subsets for characters actually used. `url()` is relative to `fonts.css`, so Vite and Next.js (Turbopack and webpack) resolve every url, and plain static hosting works. It is a separate entry from `styles.css`: skip it to provide your own fonts (the tokens fall back to `Inter` / `Noto Sans JP` / `JetBrains Mono` by plain name, then system fonts).

Font licenses (the package is `MIT AND OFL-1.1`; the font files are OFL-1.1, license texts in `dist/fonts/LICENSE-*`): Inter (© The Inter Project Authors), Noto Sans JP (© The Noto Project Authors) and JetBrains Mono (© JetBrains s.r.o.) are licensed under the [SIL Open Font License 1.1](https://openfontlicense.org), repackaged by [Fontsource](https://fontsource.org).

Requires React 18.3+ or 19.
