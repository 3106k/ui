"use client";
import { useRender } from "@base-ui/react/use-render";
import { type ComponentProps, type JSX, type ReactNode, use } from "react";
import { ShellMenuContext } from "../app-shell/context";
import { Button } from "../button/Button";
import { cx } from "../cx";

export type HeaderProps = {
  /** 左側。<Breadcrumbs> を渡す */
  breadcrumbs?: ReactNode;
  /** 右側の slot。ユーザー表示・バッジなど */
  children?: ReactNode;
  /** md 未満で出るサイドバー開閉ボタンの名前 (AppShell の中でだけ出る) */
  menuLabel?: string;
};

export function Header({ breadcrumbs, children, menuLabel = "メニューを開く" }: HeaderProps): JSX.Element {
  const menu = use(ShellMenuContext);
  return (
    <header className="ui:flex ui:flex-wrap ui:items-center ui:justify-between ui:gap-3 ui:border-b ui:border-border ui:bg-surface ui:px-5 ui:py-2">
      <div className="ui:flex ui:items-center ui:gap-3">
        {menu && (
          <Button
            ref={menu.triggerRef}
            variant="secondary"
            className="ui:w-8 ui:px-0 ui:md:hidden"
            aria-label={menuLabel}
            aria-expanded={menu.open}
            aria-controls={menu.drawerId}
            onClick={() => menu.onOpenChange(!menu.open)}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            >
              <path d="M2 4h12M2 8h12M2 12h12" />
            </svg>
          </Button>
        )}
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

export function Breadcrumbs({ label = "パンくず", children }: BreadcrumbsProps): JSX.Element {
  return (
    <nav aria-label={label}>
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
