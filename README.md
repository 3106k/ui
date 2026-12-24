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

Set `data-theme="dark"` on an ancestor (usually `<html>`) to switch to dark; anything else is light. Tokens are overridden per theme, so no extra CSS is needed. The `dark:` variant (`ui:dark:*`) follows the same attribute.

Fonts: tokens name Inter / Noto Sans JP (`--ui-font-sans`) but the font files are not shipped; load them in your app.

Requires React 18.3+ or 19.
