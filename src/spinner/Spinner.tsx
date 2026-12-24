"use client";
import type { ComponentProps, JSX } from "react";
import { cx } from "../cx";
import { useMessages } from "../i18n/UIProvider";

export type SpinnerProps = Omit<ComponentProps<"span">, "children"> & {
  /** 読み上げ用の文言 (画面には出ない) */
  label?: string;
};

/**
 * 読み込み中。role="status" で、label が読み上げられる。
 * props の role で上書きできる (role={undefined} は既定の status のまま)。外したいときは role="none" などを渡す。上書きすると status として読まれず、label も読み上げられなくなる
 * role="status" は、中身ごと後から挿入すると読まれないことがある。先に置いた領域の中に出すか、領域の aria-busy と組み合わせる
 */
export function Spinner({ label, className, role, ...props }: SpinnerProps): JSX.Element {
  const m = useMessages();
  return (
    <span {...props} role={role ?? "status"} className={cx("ui:inline-flex", className)}>
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
        className="ui:animate-spin ui:text-primary ui:motion-reduce:animate-none"
      >
        <circle cx="8" cy="8" r="6" className="ui:stroke-border" strokeWidth="2" />
        <path d="M8 2a6 6 0 0 1 6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <span className="ui:sr-only">{label ?? m.spinner.loading}</span>
    </span>
  );
}

export type SkeletonProps = Omit<ComponentProps<"div">, "children">;

/** 読み込み中の形 (棒・面)。寸法は className で決める (例: `ui:h-4 ui:w-32`)。読み上げ対象外なので、読み込み中の知らせは別に (Spinner か、領域の aria-busy) */
export function Skeleton({ className, ...props }: SkeletonProps): JSX.Element {
  return (
    <div
      {...props}
      aria-hidden="true"
      className={cx("ui:animate-pulse ui:rounded-control ui:bg-surface-muted ui:motion-reduce:animate-none", className)}
    />
  );
}
