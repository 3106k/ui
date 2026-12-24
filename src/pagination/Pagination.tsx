"use client";
import { Button as BaseButton } from "@base-ui/react/button";
import { useRender } from "@base-ui/react/use-render";
import type { ComponentProps, JSX, ReactNode } from "react";
import { cx } from "../cx";
import { useMessages } from "../i18n/UIProvider";

export type PaginationProps = {
  /** nav ランドマークの名前 */
  label?: string;
  className?: string;
  /** <PaginationItem> を並べる (前へ・ページ番号・次へ) */
  children: ReactNode;
};

export function Pagination({ label, className, children }: PaginationProps): JSX.Element {
  const m = useMessages();
  return (
    <nav aria-label={label ?? m.pagination.label} className={className}>
      <ul className="ui:m-0 ui:flex ui:list-none ui:flex-wrap ui:items-center ui:gap-1 ui:p-0">{children}</ul>
    </nav>
  );
}

export type PaginationItemProps = ComponentProps<"a"> & {
  /** 現在のページ。aria-current="page" を付ける。Link が自分で付ける場合は不要 */
  current?: boolean;
  /**
   * 押せない状態 (先頭の「前へ」・末尾の「次へ」)。要素の種類は変えず、フォーカスも残る (キーボードで最後のページに着いても迷子にならない)。
   * ボタン形は button のまま (aria-disabled)、リンク形は href を外した <a role="link" aria-disabled="true">。どちらも onClick・href・render は使われない
   */
  disabled?: boolean;
  /**
   * リンク要素の差し替え。例: `<Link to="/keys" search={{ page: 2 }} />` (TanStack Router など)。
   * render も href も無いときは、ページを切り替える button (onClick で動かす形) になる
   */
  render?: useRender.ComponentProps<"a">["render"];
};

export function PaginationItem({
  current,
  disabled,
  render,
  className,
  children,
  ...props
}: PaginationItemProps): JSX.Element {
  const asButton = render === undefined && props.href === undefined;
  // 押せないときは操作に関わるものを渡さない (onClick・href・Link への差し替え)
  const { href: _href, onClick: _onClick, ...rest } = props;
  const link = useRender({
    defaultTagName: asButton ? "button" : "a",
    // ボタン形は常に BaseButton (disabled の切り替えで要素を作り直すとフォーカスが落ちる)
    render: asButton ? <BaseButton disabled={disabled} focusableWhenDisabled /> : disabled ? undefined : render,
    props: {
      ...(disabled ? rest : props),
      ...(disabled && !asButton && { role: "link", "aria-disabled": true, tabIndex: 0 }),
      ...(current && { "aria-current": "page" }),
      children,
      className: cx(
        "ui:inline-flex ui:h-8 ui:min-w-8 ui:items-center ui:justify-center ui:rounded-control ui:px-2.5 ui:font-sans ui:text-body ui:text-foreground ui:no-underline",
        "ui:cursor-pointer ui:border-0 ui:bg-transparent ui:hover:bg-surface-muted",
        "ui:focus-visible:outline-2 ui:focus-visible:outline-offset-2 ui:focus-visible:outline-primary",
        "ui:aria-[current=page]:bg-primary-subtle ui:aria-[current=page]:font-semibold ui:aria-[current=page]:text-primary ui:aria-[current=page]:hover:bg-primary-subtle",
        "ui:aria-disabled:cursor-not-allowed ui:aria-disabled:text-muted ui:aria-disabled:hover:bg-transparent",
        "ui:data-disabled:cursor-not-allowed ui:data-disabled:text-muted ui:data-disabled:hover:bg-transparent",
        className,
      ),
    },
  });
  return <li>{link}</li>;
}
