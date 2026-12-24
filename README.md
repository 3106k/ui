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

Requires React 18.3+ or 19.
