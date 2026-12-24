"use client";
import { useRender } from "@base-ui/react/use-render";
import { type ComponentProps, type JSX, type ReactNode, useId } from "react";
import { cx } from "../cx";

export type SidebarProps = {
  /** 上部のロゴ・製品名 */
  brand?: ReactNode;
  /** nav ランドマークの名前 */
  label?: string;
  /** 下部の補足 (組織名など) */
  footer?: ReactNode;
  /** <SidebarGroup> / <SidebarItem> */
  children: ReactNode;
};

export function Sidebar({ brand, label = "メイン", footer, children }: SidebarProps): JSX.Element {
  return (
    <aside className="ui:box-border ui:flex ui:h-full ui:flex-col ui:gap-5 ui:overflow-y-auto ui:border-r ui:border-border ui:bg-sidebar ui:px-3 ui:py-4">
      {brand && (
        <div className="ui:flex ui:items-center ui:gap-2.5 ui:px-2 ui:py-1 ui:text-title ui:font-semibold">{brand}</div>
      )}
      <nav aria-label={label} className="ui:flex ui:flex-col ui:gap-4">
        {children}
      </nav>
      {footer && <div className="ui:mt-auto ui:px-3 ui:text-caption ui:text-muted">{footer}</div>}
    </aside>
  );
}

export type SidebarGroupProps = {
  /** グループ見出し。省略すると見出しなしの項目の塊になる */
  label?: ReactNode;
  children: ReactNode;
};

export function SidebarGroup({ label, children }: SidebarGroupProps): JSX.Element {
  const id = useId();
  return (
    <div className="ui:flex ui:flex-col ui:gap-1">
      {label && (
        <p id={id} className="ui:px-3 ui:text-caption ui:font-semibold ui:text-muted">
          {label}
        </p>
      )}
      <ul
        aria-labelledby={label ? id : undefined}
        className="ui:m-0 ui:flex ui:list-none ui:flex-col ui:gap-0.5 ui:p-0"
      >
        {children}
      </ul>
    </div>
  );
}

export type SidebarItemProps = ComponentProps<"a"> & {
  /** 現在地。aria-current="page" になり、強調して表示する */
  current?: boolean;
  /** リンク要素の差し替え。例: `<Link to="/keys" />` (TanStack Router など)。省略すると <a> */
  render?: useRender.ComponentProps<"a">["render"];
};

export function SidebarItem({ current, render, className, ...props }: SidebarItemProps): JSX.Element {
  const link = useRender({
    defaultTagName: "a",
    render,
    props: {
      ...props,
      "aria-current": current ? "page" : undefined,
      className: cx(
        "ui:flex ui:h-8 ui:items-center ui:rounded-control ui:px-3 ui:text-foreground ui:no-underline ui:hover:bg-surface-muted",
        "ui:focus-visible:outline-2 ui:focus-visible:outline-offset-2 ui:focus-visible:outline-primary",
        current && "ui:bg-primary-subtle ui:font-semibold ui:text-primary ui:hover:bg-primary-subtle",
        className,
      ),
    },
  });
  return <li>{link}</li>;
}
