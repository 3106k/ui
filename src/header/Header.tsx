"use client";
import { useRender } from "@base-ui/react/use-render";
import type { ComponentProps, JSX, ReactNode } from "react";
import { AppShellCollapseButton } from "../app-shell/AppShellCollapseButton";
import { AppShellMenuButton } from "../app-shell/AppShellMenuButton";
import { cx } from "../cx";
import { useMessages } from "../i18n/UIProvider";

export type HeaderProps = {
  /** 左側。<Breadcrumbs> を渡す */
  breadcrumbs?: ReactNode;
  /** 右側の slot。ユーザー表示・バッジなど */
  children?: ReactNode;
  /** md 未満で出るサイドバー開閉ボタンの名前 (AppShell の中でだけ出る) */
  menuLabel?: string;
  /** md 以上で、サイドバーを畳むボタンを左端に置く (AppShell の中でだけ出る) */
  collapsible?: boolean;
  /** 畳むボタンの名前 */
  collapseLabel?: string;
};

export function Header({ breadcrumbs, children, menuLabel, collapsible, collapseLabel }: HeaderProps): JSX.Element {
  return (
    <header className="ui:flex ui:flex-wrap ui:items-center ui:justify-between ui:gap-3 ui:border-b ui:border-border ui:bg-surface ui:px-5 ui:py-2">
      <div className="ui:flex ui:items-center ui:gap-3">
        <AppShellMenuButton label={menuLabel} />
        {collapsible && <AppShellCollapseButton label={collapseLabel} />}
        {breadcrumbs}
      </div>
      <div className="ui:flex ui:items-center ui:gap-2.5">{children}</div>
    </header>
  );
}

export type BreadcrumbsProps = {
  /** nav ランドマークの名前 */
  label?: string;
  /** <BreadcrumbsItem>。最後の 1 つに current を付ける */
  children: ReactNode;
};

export function Breadcrumbs({ label, children }: BreadcrumbsProps): JSX.Element {
  const m = useMessages();
  return (
    <nav aria-label={label ?? m.breadcrumbs.label}>
      <ol className="ui:m-0 ui:flex ui:list-none ui:flex-wrap ui:items-center ui:gap-1.5 ui:p-0 ui:text-muted">
        {children}
      </ol>
    </nav>
  );
}

export type BreadcrumbsItemProps = ComponentProps<"a"> & {
  /** 現在のページ (最後の項目)。リンクにせず aria-current="page" の文字にする */
  current?: boolean;
  /** リンク要素の差し替え。例: `<Link to="/dev" />`。省略すると <a>。使うときは href を渡さず、Link の to などを使う */
  render?: useRender.ComponentProps<"a">["render"];
};

export function BreadcrumbsItem({ current, render, className, children, ...props }: BreadcrumbsItemProps): JSX.Element {
  // 現在のページはリンクではないので、a 用の props (href など) は流さない
  const element = useRender(
    current
      ? {
          defaultTagName: "span",
          props: { "aria-current": "page", children, className: cx("ui:text-foreground", className) },
        }
      : {
          defaultTagName: "a",
          render,
          props: {
            ...props,
            children,
            className: cx(
              "ui:rounded-control ui:hover:underline ui:focus-visible:outline-2 ui:focus-visible:outline-offset-2 ui:focus-visible:outline-primary",
              className,
            ),
          },
        },
  );
  return (
    <li className="ui:flex ui:items-center ui:gap-1.5">
      {element}
      {!current && <span aria-hidden="true">/</span>}
    </li>
  );
}
