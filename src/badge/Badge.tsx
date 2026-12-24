"use client";
import type { ComponentProps, JSX, ReactNode } from "react";
import { cx } from "../cx";

export type BadgeTone = "success" | "warning" | "danger" | "info" | "neutral";

/** Alert と共有する (index.ts からは出さない) */
export const tones: Record<BadgeTone, { bg: string; icon: ReactNode }> = {
  success: {
    bg: "ui:bg-success-subtle",
    icon: (
      <>
        <circle cx="7" cy="7" r="6.5" className="ui:fill-success" />
        <path
          d="M4 7.2l2 2 4-4.2"
          fill="none"
          className="ui:stroke-surface"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </>
    ),
  },
  warning: {
    bg: "ui:bg-warning-subtle",
    // amber は塗りのアイコンと地だけ。amber は淡い地に 1.85:1 しかないので、暗い固定色の縁取りで形を見分けさせる (縁取り/地 15.4:1)。記号も同じ暗い固定色
    icon: (
      <>
        <path
          d="M7 1.2 13.2 12.5H.8z"
          className="ui:fill-warning"
          stroke="#14181f"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        <path d="M7 5.2v3.4M7 10.3v.2" stroke="#14181f" strokeWidth="1.6" strokeLinecap="round" />
      </>
    ),
  },
  danger: {
    bg: "ui:bg-danger-subtle",
    icon: (
      <>
        <circle cx="7" cy="7" r="6.5" className="ui:fill-danger" />
        <path
          d="M4.8 4.8l4.4 4.4M9.2 4.8l-4.4 4.4"
          className="ui:stroke-surface"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </>
    ),
  },
  info: {
    bg: "ui:bg-info-subtle",
    icon: (
      <>
        <circle cx="7" cy="7" r="6.5" className="ui:fill-info" />
        <path d="M7 6.2v3.8M7 4v.2" className="ui:stroke-surface" strokeWidth="1.6" strokeLinecap="round" />
      </>
    ),
  },
  neutral: { bg: "ui:bg-surface-muted ui:ring-1 ui:ring-border ui:ring-inset", icon: null },
};

export type BadgeProps = ComponentProps<"span"> & { tone?: BadgeTone };

/** 状態バッジ。色だけに頼らず、状態ごとに形の違うアイコン + 本文色の文字で伝える */
export function Badge({ tone = "neutral", className, children, ...props }: BadgeProps): JSX.Element {
  const t = tones[tone];
  return (
    <span
      {...props}
      className={cx(
        "ui:inline-flex ui:items-center ui:gap-1.5 ui:rounded-full ui:py-px ui:pr-2 ui:text-caption ui:font-semibold ui:text-foreground",
        t.icon ? "ui:pl-1.5" : "ui:pl-2",
        t.bg,
        className,
      )}
    >
      {t.icon && (
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" className="ui:flex-none">
          {t.icon}
        </svg>
      )}
      {children}
    </span>
  );
}
