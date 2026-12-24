"use client";
import { useRender } from "@base-ui/react/use-render";
import { type ComponentProps, type JSX, type ReactNode, useContext, useId } from "react";
import { DrawerCloseContext } from "../app-shell/context";
import { cx } from "../cx";
import { useMessages } from "../i18n/UIProvider";

/**
 * AppShell の中では、md 未満でドロワーが開いている間だけサイドバーが 2 つ描画される (md 以上の列は CSS で隠れるだけ)。
 * 固定の id や、状態を持つ子 (入力中のフォームなど) を入れないこと。
 */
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

export function Sidebar({ brand, label, footer, children }: SidebarProps): JSX.Element {
  const m = useMessages();
  return (
    <div className="ui:box-border ui:flex ui:h-full ui:flex-col ui:gap-5 ui:overflow-y-auto ui:border-r ui:border-border ui:bg-sidebar ui:px-3 ui:py-4">
      {brand && (
        <div className="ui:flex ui:items-center ui:gap-2.5 ui:px-2 ui:py-1 ui:text-title ui:font-semibold">{brand}</div>
      )}
      <nav aria-label={label ?? m.sidebar.label} className="ui:flex ui:flex-col ui:gap-4">
        {children}
      </nav>
      {footer && <div className="ui:mt-auto ui:px-3 ui:text-caption ui:text-muted">{footer}</div>}
    </div>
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
  /** 現在地。aria-current="page" を付ける。強調は aria-current に連動するので、Link が自分で付ける場合は不要 */
  current?: boolean;
  /** リンク要素の差し替え。例: `<Link to="/keys" />` (TanStack Router など)。省略すると <a>。使うときは href を渡さず、Link の to などを使う */
  render?: useRender.ComponentProps<"a">["render"];
};

export function SidebarItem({ current, render, className, onClick, ...props }: SidebarItemProps): JSX.Element {
  // ドロワーの中なら、選択 (リンク遷移) で閉じる
  const closeDrawer = useContext(DrawerCloseContext);
  const link = useRender({
    defaultTagName: "a",
    render,
    props: {
      ...props,
      onClick: (e: React.MouseEvent<HTMLAnchorElement>) => {
        onClick?.(e);
        // 新しいタブで開く操作 (中クリック・修飾キー付き) では今のページに居続けるので閉じない。
        // defaultPrevented は見ない: ルーターの <Link> は遷移を自分で行うために preventDefault するので、それでも閉じる必要がある
        if (e.button === 0 && !(e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)) closeDrawer?.();
      },
      ...(current && { "aria-current": "page" }),
      className: cx(
        "ui:flex ui:h-8 ui:items-center ui:rounded-control ui:px-3 ui:text-foreground ui:no-underline ui:hover:bg-surface-muted",
        "ui:focus-visible:outline-2 ui:focus-visible:outline-offset-2 ui:focus-visible:outline-primary",
        "ui:aria-[current=page]:bg-primary-subtle ui:aria-[current=page]:font-semibold ui:aria-[current=page]:text-primary ui:aria-[current=page]:hover:bg-primary-subtle",
        className,
      ),
    },
  });
  return <li>{link}</li>;
}
