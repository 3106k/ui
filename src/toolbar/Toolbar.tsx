"use client";
import { Toolbar as BaseToolbar } from "@base-ui/react/toolbar";
import type { ComponentProps, JSX, ReactNode } from "react";
import { type ButtonSize, type ButtonVariant, buttonClass } from "../button/Button";
import { iconButtonClass } from "../button/IconButton";
import { cx } from "../cx";

export type ToolbarProps = Omit<ComponentProps<typeof BaseToolbar.Root>, "aria-label" | "orientation"> & {
  /** ツールバーの名前 (読み上げ用)。必須 */
  "aria-label": string;
  /** <ToolbarButton> / <ToolbarIconButton> / <ToolbarSeparator>。<Menu trigger={<ToolbarButton …/>}> も置ける */
  children: ReactNode;
};

/**
 * 横に並ぶ操作の束。Tab で 1 回入り (もう 1 回で出る)、← → で中を移り (端で反対側へ回る)。
 * 中の操作は <ToolbarButton> / <ToolbarIconButton> を使う (ただの <Button> は ← → の対象にならない)。
 */
export function Toolbar({ className, ...props }: ToolbarProps): JSX.Element {
  return (
    <BaseToolbar.Root
      {...props}
      className={cx("ui:flex ui:items-center ui:gap-1 ui:font-sans", typeof className === "string" && className)}
    />
  );
}

export type ToolbarButtonProps = ComponentProps<typeof BaseToolbar.Button> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

/** ツールバーの中の Button。見た目は Button と同じ (既定は secondary) */
export function ToolbarButton({
  variant = "secondary",
  size = "md",
  className,
  ...props
}: ToolbarButtonProps): JSX.Element {
  return (
    <BaseToolbar.Button
      {...props}
      className={cx(buttonClass(variant, false, size), typeof className === "string" && className)}
    />
  );
}

export type ToolbarIconButtonProps = Omit<ComponentProps<typeof BaseToolbar.Button>, "aria-label"> & {
  /** ボタンの名前 (必須) */
  "aria-label": string;
  /** md は 32px、sm は 24px (IconButton と同じ) */
  size?: "md" | "sm";
};

/** ツールバーの中の IconButton。<Menu trigger={<ToolbarIconButton aria-label="…">…</ToolbarIconButton>}> にそのまま渡せる */
export function ToolbarIconButton({ size = "md", className, ...props }: ToolbarIconButtonProps): JSX.Element {
  return (
    <BaseToolbar.Button {...props} className={cx(iconButtonClass(size), typeof className === "string" && className)} />
  );
}

export type ToolbarSeparatorProps = Omit<ComponentProps<typeof BaseToolbar.Separator>, "orientation">;

/** 操作の区切り線 (縦) */
export function ToolbarSeparator({ className, ...props }: ToolbarSeparatorProps): JSX.Element {
  return (
    <BaseToolbar.Separator
      {...props}
      className={cx("ui:mx-1 ui:h-5 ui:w-px ui:shrink-0 ui:bg-border", typeof className === "string" && className)}
    />
  );
}
