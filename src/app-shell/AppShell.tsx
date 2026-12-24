"use client";
import type { JSX, ReactNode } from "react";

export type AppShellProps = {
  /** 左のサイドバー。<Sidebar> を渡す */
  sidebar: ReactNode;
  /** 上部のヘッダー。<Header> を渡す */
  header: ReactNode;
  /** 本文。<main> の中に置かれ、ここだけスクロールする */
  children: ReactNode;
};

// サイドバーとヘッダーは固定し、本文だけスクロールさせる。viewport に fixed で貼り付けるので、利用側の body の margin に左右されない。
// ponytail: 狭い画面でのサイドバーの折りたたみは未対応 (幅は常に 16rem)。
export function AppShell({ sidebar, header, children }: AppShellProps): JSX.Element {
  return (
    <div className="ui:fixed ui:inset-0 ui:grid ui:grid-cols-[16rem_minmax(0,1fr)] ui:grid-rows-[auto_minmax(0,1fr)] ui:bg-background ui:font-sans ui:text-body ui:text-foreground">
      <div className="ui:row-span-2 ui:min-h-0">{sidebar}</div>
      {header}
      <main
        // スクロール領域はキーボードで操作できる必要がある (axe: scrollable-region-focusable)。中にフォーカス可能な要素がない場合も効く
        // biome-ignore lint/a11y/noNoninteractiveTabindex: 上記の理由
        tabIndex={0}
        className="ui:min-h-0 ui:overflow-y-auto ui:p-5 ui:focus-visible:outline-2 ui:focus-visible:-outline-offset-2 ui:focus-visible:outline-primary"
      >
        {children}
      </main>
    </div>
  );
}
