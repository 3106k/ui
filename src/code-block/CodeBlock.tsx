"use client";
import type { JSX } from "react";
import { Button } from "../button/Button";
import { useCopy } from "../copy-field/useCopy";
import { cx } from "../cx";
import { useMessages } from "../i18n/UIProvider";

export type CodeBlockProps = {
  /** 表示してコピーするコード (複数行可。改行・字下げはそのまま出す) */
  children: string;
  /** コードの名前 (例: 計測タグ)。コード部分の名前になり、文字列ならコピーのボタン名にも使う */
  label?: string;
  /** コピーのボタンの名前 (aria-label)。省略すると messages (label があれば「{label}をコピー」) */
  copyLabel?: string;
  /** true で長い行を折り返す。既定は折り返さず横にスクロール */
  wrap?: boolean;
  className?: string;
};

/** 複数行のコードを等幅で出し、コピーのボタンを付ける。コピーの動きと文言は CopyField と同じ (messages.copyField) */
export function CodeBlock({ children, label, copyLabel, wrap, className }: CodeBlockProps): JSX.Element {
  const messages = useMessages();
  const m = messages.copyField;
  const { state, copy } = useCopy(children);

  return (
    <div
      className={cx(
        "ui:flex ui:flex-col ui:gap-1 ui:rounded-control ui:border ui:border-solid ui:border-border ui:bg-surface-muted ui:p-2",
        className,
      )}
    >
      <div className="ui:flex ui:items-start ui:gap-2">
        {/* 横スクロールする領域はキーボードで届くようにする (tabIndex・WCAG 2.1.1)。名前は region (section) で付ける */}
        <section
          aria-label={label ?? messages.codeBlock.code}
          // biome-ignore lint/a11y/noNoninteractiveTabindex: 横スクロールするコードをキーボードで読めるように
          tabIndex={0}
          className={cx(
            "ui:min-w-0 ui:flex-1 ui:rounded-control ui:p-1",
            "ui:focus-visible:outline-2 ui:focus-visible:outline-offset-0 ui:focus-visible:outline-primary",
            !wrap && "ui:overflow-x-auto",
          )}
        >
          <pre
            className={cx(
              "ui:m-0 ui:font-mono ui:text-caption ui:text-foreground",
              wrap && "ui:whitespace-pre-wrap ui:break-all",
            )}
          >
            <code>{children}</code>
          </pre>
        </section>
        <Button
          variant="secondary"
          className="ui:flex-none"
          aria-label={copyLabel ?? (label ? m.copyLabeled.replaceAll("{label}", () => label) : m.copy)}
          onClick={copy}
        >
          {m.copy}
        </Button>
      </div>
      <span
        role="status"
        className={cx(
          "ui:text-caption",
          state === "idle" && "ui:sr-only",
          state === "failed" ? "ui:text-danger" : "ui:text-success",
        )}
      >
        {state === "copied" ? m.copied : state === "failed" ? m.failed : ""}
      </span>
    </div>
  );
}
