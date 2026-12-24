"use client";
import { Separator as BaseSeparator } from "@base-ui/react/separator";
import type { ComponentProps, JSX } from "react";
import { cx } from "../cx";

export type SeparatorProps = ComponentProps<typeof BaseSeparator>;

export function Separator({ orientation = "horizontal", className, ...props }: SeparatorProps): JSX.Element {
  return (
    <BaseSeparator
      {...props}
      orientation={orientation}
      className={cx(
        "ui:shrink-0 ui:bg-border",
        orientation === "vertical" ? "ui:w-px ui:self-stretch" : "ui:h-px ui:w-full",
        typeof className === "string" && className,
      )}
    />
  );
}
