"use client";
import type { JSX, ReactNode } from "react";
import { cx } from "../cx";

export type DescriptionListProps = {
  /** 項目名と値の組。値は ReactNode (リンク・バッジなど) */
  items: readonly { term: ReactNode; description: ReactNode }[];
  className?: string;
};

/**
 * 項目名と値の並び (実行・データセットの詳細用)。dl / dt / dd。
 * 幅が足りる間は横に並べ (1 項目 11rem 以上)、狭いと 1 列に積む。値は長くても折り返す。
 */
export function DescriptionList({ items, className }: DescriptionListProps): JSX.Element {
  return (
    <dl
      className={cx(
        "ui:m-0 ui:grid ui:grid-cols-[repeat(auto-fit,minmax(min(11rem,100%),1fr))] ui:gap-x-6 ui:gap-y-3 ui:font-sans ui:text-body ui:text-foreground",
        className,
      )}
    >
      {items.map((item, i) => (
        // 項目は並べ替えない一覧なので index でよい (term は ReactNode で key にできない)
        // biome-ignore lint/suspicious/noArrayIndexKey: 静的な一覧
        <div key={i} className="ui:min-w-0">
          <dt className="ui:text-caption ui:text-muted">{item.term}</dt>
          <dd className="ui:m-0 ui:wrap-anywhere">{item.description}</dd>
        </div>
      ))}
    </dl>
  );
}
