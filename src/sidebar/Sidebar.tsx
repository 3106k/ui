"use client";
import { useRender } from "@base-ui/react/use-render";
import { type ComponentProps, type JSX, type ReactNode, useContext, useId } from "react";
import { DrawerCloseContext, SidebarCollapsedContext } from "../app-shell/context";
import { cx } from "../cx";
import { useMessages } from "../i18n/UIProvider";
import { Tooltip } from "../tooltip/Tooltip";

/**
 * AppShell の中では、md 未満でドロワーが開いている間だけサイドバーが 2 つ描画される (md 以上の列は CSS で隠れるだけ)。
 * 固定の id や、状態を持つ子 (入力中のフォームなど) を入れないこと。
 *
 * <AppShell collapsed> では、md 以上で 56px の細い列に畳まれる (ドロワーは畳まれない)。
 * 畳むと brand は先頭の要素ぶんだけ (ロゴを先頭に置く)、footer とグループ見出しの文字は隠れ、項目は icon だけになり名前は Tooltip に出る。
 */
export type SidebarProps = {
  /** 上部のロゴ・製品名 */
  brand?: ReactNode;
  /** 畳んだとき (57px 幅) の brand の代わり。小さいマーク (アイコン 1 つ) や、アイコンだけの <Menu> の trigger を置く。省略すると brand を先頭の要素ぶんだけ出す */
  collapsedBrand?: ReactNode;
  /** nav ランドマークの名前 */
  label?: string;
  /** 下部の補足 (組織名など) */
  footer?: ReactNode;
  /** <SidebarGroup> / <SidebarItem> */
  children: ReactNode;
};

export function Sidebar({ brand, collapsedBrand, label, footer, children }: SidebarProps): JSX.Element {
  const m = useMessages();
  const collapsed = useContext(SidebarCollapsedContext);
  return (
    <div className="ui:box-border ui:flex ui:h-full ui:flex-col ui:gap-5 ui:overflow-x-hidden ui:overflow-y-auto ui:border-r ui:border-border ui:bg-sidebar ui:px-3 ui:py-4">
      {collapsed && collapsedBrand ? (
        <div className="ui:flex ui:items-center ui:justify-center ui:py-1">{collapsedBrand}</div>
      ) : (
        brand && (
          <div
            className={cx(
              "ui:flex ui:items-center ui:gap-2.5 ui:py-1 ui:text-title ui:font-semibold",
              collapsed ? "ui:overflow-hidden ui:whitespace-nowrap ui:px-0.5" : "ui:px-2",
            )}
          >
            {brand}
          </div>
        )
      )}
      <nav
        aria-label={label ?? m.sidebar.label}
        className={cx("ui:flex ui:flex-col", collapsed ? "ui:gap-2" : "ui:gap-4")}
      >
        {children}
      </nav>
      {footer && !collapsed && <div className="ui:mt-auto ui:px-3 ui:text-caption ui:text-muted">{footer}</div>}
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
  const collapsed = useContext(SidebarCollapsedContext);
  return (
    <div className="ui:flex ui:flex-col ui:gap-1">
      {label && (
        // 小さく色を落とし、右に細い線を引いて項目 (太字・濃い色) と見分ける。畳むと文字は読み上げ用だけ残し、線だけ見せる
        <p
          id={id}
          className={cx(
            "ui:flex ui:items-center ui:gap-2 ui:text-caption ui:tracking-wider ui:whitespace-nowrap ui:text-muted ui:after:h-px ui:after:flex-1 ui:after:bg-border ui:after:content-['']",
            collapsed ? "ui:pt-1 ui:pb-1.5" : "ui:pl-2.5 ui:pb-1",
          )}
        >
          <span className={collapsed ? "ui:sr-only" : undefined}>{label}</span>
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
  /** 項目の左のアイコン (lucide-react など。16px 程度)。通常は muted、ホバーで文字色、選択中で primary になる。畳んだサイドバーではこれだけが見える (名前は Tooltip) ので、畳めるシェルでは付ける */
  icon?: ReactNode;
  /** リンク要素の差し替え。例: `<Link to="/keys" />` (TanStack Router など)。省略すると <a>。使うときは href を渡さず、Link の to などを使う */
  render?: useRender.ComponentProps<"a">["render"];
};

export function SidebarItem({
  current,
  icon,
  render,
  className,
  onClick,
  children,
  ...props
}: SidebarItemProps): JSX.Element {
  const collapsed = useContext(SidebarCollapsedContext);
  // 畳むと名前は Tooltip に出す。icon があれば名前は隠し、無ければ (隠すと何も見えない) 省略して (truncate) 32px に収める
  const hideLabel = collapsed && !!icon;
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
      children: icon ? (
        <>
          <span
            aria-hidden="true"
            className="ui:flex ui:flex-none ui:text-muted ui:group-hover/item:text-foreground ui:group-aria-[current=page]/item:text-primary"
          >
            {icon}
          </span>
          <span className={hideLabel ? "ui:sr-only" : "ui:min-w-0 ui:truncate"}>{children}</span>
        </>
      ) : (
        <span className="ui:min-w-0 ui:truncate">{children}</span>
      ),
      className: cx(
        "ui:group/item ui:flex ui:h-8 ui:items-center ui:rounded-control ui:text-foreground ui:no-underline ui:hover:bg-surface-muted",
        icon ? (hideLabel ? "ui:justify-center ui:px-2" : "ui:gap-2.5 ui:px-2.5") : "ui:px-3",
        "ui:focus-visible:outline-2 ui:focus-visible:outline-offset-2 ui:focus-visible:outline-primary",
        "ui:aria-[current=page]:bg-primary-subtle ui:aria-[current=page]:font-semibold ui:aria-[current=page]:text-primary ui:aria-[current=page]:hover:bg-primary-subtle",
        className,
      ),
    },
  });
  return <li>{collapsed ? <Tooltip trigger={link} content={children} side="right" /> : link}</li>;
}
