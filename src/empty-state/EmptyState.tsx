"use client";
import type { JSX, ReactNode } from "react";
import { cx } from "../cx";

export type EmptyStateProps = {
  /** 装飾のアイコン (任意)。muted の色で出す。読み上げからは外す */
  icon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** ボタンやリンク (任意) */
  action?: ReactNode;
  className?: string;
};

/** 表以外 (カードの中など) で、中身が 0 件のときの表示。表の中は TableEmpty。見た目は TableEmpty とそろえている */
export function EmptyState({ icon, title, description, action, className }: EmptyStateProps): JSX.Element {
  return (
    <div className={cx("ui:flex ui:flex-col ui:items-center ui:gap-2 ui:px-6 ui:py-7 ui:text-center", className)}>
      {icon && (
        <span aria-hidden="true" className="ui:inline-flex ui:text-muted">
          {icon}
        </span>
      )}
      <p className="ui:m-0 ui:text-title ui:font-semibold">{title}</p>
      {description && <p className="ui:m-0 ui:text-muted">{description}</p>}
      {action && <div className="ui:mt-2">{action}</div>}
    </div>
  );
}
