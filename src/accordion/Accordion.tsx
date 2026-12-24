"use client";
import { Accordion as BaseAccordion } from "@base-ui/react/accordion";
import type { ComponentProps, JSX, ReactNode } from "react";
import { cx } from "../cx";

/** 開閉の矢印 (開くと回る)。Collapsible と共有する (index.ts からは出さない) */
export function Chevron(): JSX.Element {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="ui:flex-none ui:text-muted ui:transition-transform ui:duration-150 ui:group-data-panel-open:rotate-180 ui:motion-reduce:transition-none"
    >
      <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** 開閉パネルの共通クラス。高さを変えながら開閉する */
export const panelClass =
  "ui:h-(--accordion-panel-height) ui:overflow-hidden ui:text-body ui:transition-[height] ui:duration-150 ui:data-ending-style:h-0 ui:data-starting-style:h-0 ui:motion-reduce:transition-none";

export type AccordionProps = Omit<ComponentProps<typeof BaseAccordion.Root>, "value" | "defaultValue"> & {
  /** 開いておく項目の value (複数なら複数)。指定しなければ全部閉じて始まる */
  defaultOpen?: string[];
};

/**
 * 見出しのボタンで開閉する一覧。既定は同時に 1 つだけ開く。`multiple` で複数同時に開ける。
 * 項目は value を必ず付ける (defaultOpen がそれを指す)。
 */
export function Accordion({ defaultOpen, className, ...props }: AccordionProps): JSX.Element {
  return (
    <BaseAccordion.Root
      {...props}
      defaultValue={defaultOpen}
      className={cx(
        "ui:rounded-card ui:border ui:border-border ui:bg-surface ui:font-sans ui:text-foreground",
        typeof className === "string" && className,
      )}
    />
  );
}

export type AccordionItemProps = Omit<ComponentProps<typeof BaseAccordion.Item>, "value" | "title"> & {
  value: string;
  /** 見出しの文言 (ボタンの名前になる) */
  title: ReactNode;
  /** 見出しのレベル (h2〜h6 の数字)。ページの見出し階層に合わせる (既定 3) */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
};

export function AccordionItem({
  value,
  title,
  headingLevel = 3,
  className,
  children,
  ...props
}: AccordionItemProps): JSX.Element {
  const Heading = `h${headingLevel}` as const;
  return (
    <BaseAccordion.Item
      {...props}
      value={value}
      className={cx("ui:border-b ui:border-border ui:last:border-b-0", typeof className === "string" && className)}
    >
      <BaseAccordion.Header render={<Heading />} className="ui:m-0 ui:text-body">
        <BaseAccordion.Trigger
          className={cx(
            "ui:group ui:flex ui:min-h-10 ui:w-full ui:cursor-default ui:items-center ui:justify-between ui:gap-3 ui:border-0 ui:bg-transparent ui:px-4 ui:py-2 ui:text-left ui:font-sans ui:text-body ui:font-semibold ui:text-foreground ui:hover:bg-surface-muted",
            "ui:focus-visible:outline-2 ui:focus-visible:-outline-offset-2 ui:focus-visible:outline-primary",
            "ui:data-disabled:cursor-not-allowed ui:data-disabled:opacity-50",
          )}
        >
          {title}
          <Chevron />
        </BaseAccordion.Trigger>
      </BaseAccordion.Header>
      <BaseAccordion.Panel className={panelClass}>
        <div className="ui:px-4 ui:pt-1 ui:pb-4 ui:text-muted">{children}</div>
      </BaseAccordion.Panel>
    </BaseAccordion.Item>
  );
}
