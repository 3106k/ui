"use client";
import { Button as BaseButton } from "@base-ui/react/button";
import type { ComponentProps, JSX } from "react";
import { cx } from "../cx";

const sizes = {
  md: "ui:h-8 ui:w-8 ui:hover:bg-surface-muted ui:aria-expanded:bg-surface-muted",
  sm: "ui:h-6 ui:w-6 ui:hover:bg-border ui:aria-expanded:bg-border",
} as const;

export type IconButtonProps = Omit<ComponentProps<typeof BaseButton>, "aria-label"> & {
  /** ボタンの名前 (必須)。アイコンだけなので読み上げの唯一の手がかり */
  "aria-label": string;
  /** md は 32px、sm は 24px。sm は地の色が surface-muted の表の行の中で使う (ホバーの色が行と重ならない) */
  size?: keyof typeof sizes;
};

/** IconButton と ToolbarIconButton が共有する見た目 */
export function iconButtonClass(size: keyof typeof sizes = "md"): string {
  return cx(
    "ui:box-border ui:inline-flex ui:flex-none ui:items-center ui:justify-center ui:rounded-control ui:border-0 ui:border-solid ui:bg-transparent ui:p-0 ui:font-sans ui:text-foreground",
    "ui:focus-visible:outline-2 ui:focus-visible:outline-offset-2 ui:focus-visible:outline-primary",
    "ui:data-disabled:cursor-not-allowed ui:data-disabled:opacity-50",
    sizes[size],
  );
}

/** アイコンだけの枠なしボタン。行の 3 点メニューを開くボタンなど。<Menu trigger={…}> にそのまま渡せる */
export function IconButton({ size = "md", className, ...props }: IconButtonProps): JSX.Element {
  return <BaseButton {...props} className={cx(iconButtonClass(size), typeof className === "string" && className)} />;
}
