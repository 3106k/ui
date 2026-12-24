"use client";
import { Button as BaseButton } from "@base-ui/react/button";
import type { ComponentProps, JSX } from "react";
import { cx } from "../cx";

// preflight なしの利用側ではブラウザ既定の border (outset) が出るので、全 variant で style・幅・色を明示する
const variants = {
  primary: "ui:border-0 ui:border-solid ui:bg-primary ui:text-primary-foreground ui:hover:opacity-90",
  secondary: "ui:border ui:border-solid ui:border-border ui:bg-surface ui:text-foreground ui:hover:bg-surface-muted",
  danger: "ui:border-0 ui:border-solid ui:bg-danger ui:text-danger-foreground ui:hover:opacity-90",
} as const;

export type ButtonVariant = keyof typeof variants;

/** Button と ButtonLink が共有する見た目 */
export function buttonClass(variant: ButtonVariant): string {
  return cx(
    "ui:box-border ui:inline-flex ui:h-8 ui:items-center ui:justify-center ui:gap-2 ui:rounded-control ui:px-3.5 ui:font-sans ui:text-body ui:font-semibold",
    "ui:focus-visible:outline-2 ui:focus-visible:outline-offset-2 ui:focus-visible:outline-primary",
    "ui:data-disabled:cursor-not-allowed ui:data-disabled:opacity-50",
    variants[variant],
  );
}

export type ButtonProps = ComponentProps<typeof BaseButton> & {
  variant?: ButtonVariant;
};

export function Button({ variant = "primary", className, ...props }: ButtonProps): JSX.Element {
  return <BaseButton {...props} className={cx(buttonClass(variant), typeof className === "string" && className)} />;
}
