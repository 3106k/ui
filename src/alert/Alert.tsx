"use client";
import type { ComponentProps, JSX, ReactNode } from "react";
import { type BadgeTone, tones } from "../badge/Badge";
import { cx } from "../cx";
import { useMessages } from "../i18n/UIProvider";

export type AlertTone = Exclude<BadgeTone, "neutral">;

export type AlertProps = Omit<ComponentProps<"div">, "title"> & {
  /** 状態。Badge と同じ形のアイコンと地の色で伝える (既定 info) */
  tone?: AlertTone;
  /** 読み上げ用の状態名 (画面には出ない)。既定は tone に応じた「情報 / 成功 / 注意 / エラー」 */
  toneLabel?: string;
  /** 見出し */
  title?: ReactNode;
  /** 右 (狭いと下) に置く操作。ボタンやリンク */
  action?: ReactNode;
};

/**
 * ページ内のお知らせ枠。
 *
 * `role` は既定で付けない (静的なお知らせは読み上げを割り込ませない)。用途に合わせて利用側が渡す:
 * - 操作や通信の失敗など、今すぐ気づかせるべき重要なエラーだけ `role="alert"` (割り込んで読まれる)
 * - 表示後に更新される進捗・結果は `role="status"` (読み上げを邪魔しない)
 * - それ以外 (常設のお知らせ・注意書き) は無し
 */
export function Alert({
  tone = "info",
  toneLabel,
  title,
  action,
  className,
  children,
  ...props
}: AlertProps): JSX.Element {
  const t = tones[tone];
  const m = useMessages().alert;
  const prefix = toneLabel ?? m[tone];
  return (
    <div
      {...props}
      className={cx(
        "ui:flex ui:flex-wrap ui:items-start ui:gap-x-2.5 ui:gap-y-2 ui:rounded-control ui:px-3.5 ui:py-2.5 ui:text-body ui:text-foreground",
        t.bg,
        tone === "danger" && "ui:ring-1 ui:ring-danger ui:ring-inset",
        className,
      )}
    >
      <svg width="16" height="16" viewBox="0 0 14 14" aria-hidden="true" className="ui:mt-0.5 ui:flex-none">
        {t.icon}
      </svg>
      <div className="ui:min-w-0 ui:flex-1 ui:basis-60">
        {prefix !== "" && <span className="ui:sr-only">{prefix}: </span>}
        {title != null && title !== false && <p className="ui:m-0 ui:font-semibold">{title}</p>}
        {children != null && children !== false && (
          <div className={cx("ui:m-0", title != null && title !== false && "ui:mt-1")}>{children}</div>
        )}
      </div>
      {action != null && action !== false && (
        <div className="ui:flex ui:flex-none ui:items-center ui:gap-2">{action}</div>
      )}
    </div>
  );
}
