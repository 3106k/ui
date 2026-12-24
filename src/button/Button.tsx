"use client";
import { Button as BaseButton } from "@base-ui/react/button";
import type { ComponentProps, JSX } from "react";
import { cx } from "../cx";

const variants = {
  primary: "ui:bg-primary ui:text-primary-foreground ui:hover:opacity-90",
  secondary: "ui:border ui:border-border ui:bg-surface ui:text-foreground ui:hover:bg-surface-muted",
  danger: "ui:bg-danger ui:text-danger-foreground ui:hover:opacity-90",
} as const;

export type ButtonProps = ComponentProps<typeof BaseButton> & {
  variant?: keyof typeof variants;
};

export function Button({ variant = "primary", className, ...props }: ButtonProps): JSX.Element {
  return (
    <BaseButton
      {...props}
      className={cx(
        "ui:inline-flex ui:h-8 ui:items-center ui:justify-center ui:gap-2 ui:rounded-control ui:px-3.5 ui:font-sans ui:text-body ui:font-semibold",
        "ui:focus-visible:outline-2 ui:focus-visible:outline-offset-2 ui:focus-visible:outline-primary",
        "ui:data-disabled:cursor-not-allowed ui:data-disabled:opacity-50",
        variants[variant],
        typeof className === "string" && className,
      )}
    />
  );
}
