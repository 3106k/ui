"use client";
import { Collapsible as BaseCollapsible } from "@base-ui/react/collapsible";
import type { ComponentProps, JSX, ReactNode } from "react";
import { Chevron } from "../accordion/Accordion";
import { cx } from "../cx";

export type CollapsibleProps = Omit<ComponentProps<typeof BaseCollapsible.Root>, "title"> & {
  /** 開閉ボタンの文言 (ボタンの名前になる) */
  title: ReactNode;
  /** トリガーを幅いっぱいにする (既定は文字ぶんの幅)。title は左寄せで残りの幅を取るので、右に件数などを寄せるときは title の中に `<span className="ui:ml-auto">` を置く */
  fullWidth?: boolean;
  /** トリガーの文字色。"primary" (既定) はリンク色、"foreground" は本文と同じ色 (ツリーのフォルダー行など) */
  tone?: "primary" | "foreground";
  /** トリガーのボタンに付く class (Root の className は外枠に付く) */
  triggerClassName?: string;
};

/** 単体の開閉。`open` / `defaultOpen` / `onOpenChange` は Base UI のまま */
export function Collapsible({
  title,
  fullWidth,
  tone = "primary",
  triggerClassName,
  className,
  children,
  ...props
}: CollapsibleProps): JSX.Element {
  return (
    <BaseCollapsible.Root
      {...props}
      className={cx("ui:font-sans ui:text-body ui:text-foreground", typeof className === "string" && className)}
    >
      <BaseCollapsible.Trigger
        className={cx(
          "ui:group ui:h-8 ui:cursor-default ui:items-center ui:gap-1.5 ui:rounded-control ui:border-0 ui:bg-transparent ui:px-1 ui:font-sans ui:text-body ui:font-semibold ui:hover:bg-surface-muted",
          fullWidth ? "ui:box-border ui:flex ui:w-full" : "ui:inline-flex",
          tone === "primary" ? "ui:text-primary" : "ui:text-foreground",
          "ui:focus-visible:outline-2 ui:focus-visible:outline-offset-2 ui:focus-visible:outline-primary",
          "ui:data-disabled:cursor-not-allowed ui:data-disabled:opacity-50",
          triggerClassName,
        )}
      >
        {fullWidth ? (
          <span className="ui:flex ui:min-w-0 ui:flex-1 ui:items-center ui:gap-1.5 ui:text-left">{title}</span>
        ) : (
          title
        )}
        <Chevron />
      </BaseCollapsible.Trigger>
      <BaseCollapsible.Panel className="ui:h-(--collapsible-panel-height) ui:overflow-hidden ui:transition-[height] ui:duration-150 ui:data-ending-style:h-0 ui:data-starting-style:h-0 ui:motion-reduce:transition-none">
        <div className="ui:pt-2">{children}</div>
      </BaseCollapsible.Panel>
    </BaseCollapsible.Root>
  );
}
