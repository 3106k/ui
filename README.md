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

Fonts: tokens name Inter / Noto Sans JP (`--ui-font-sans`) but the font files are not shipped; load them in your app.

Requires React 18.3+ or 19.
<!-- review-harness verification -->
