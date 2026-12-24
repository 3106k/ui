"use client";
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { Separator } from "@base-ui/react/separator";
import type { ComponentProps, JSX, ReactElement, ReactNode } from "react";
import { cx } from "../cx";

export type MenuProps = {
  /** 開くきっかけになる要素。「…」の Button などをそのまま渡す (アイコンだけなら aria-label を付ける) */
  trigger: ReactElement;
  /** <MenuItem> と <MenuSeparator> */
  children: ReactNode;
  /** ポップアップの外枠に付く */
  className?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export function Menu({ trigger, children, className, open, onOpenChange }: MenuProps): JSX.Element {
  return (
    <BaseMenu.Root open={open} onOpenChange={onOpenChange}>
      <BaseMenu.Trigger render={trigger} />
      <BaseMenu.Portal>
        <BaseMenu.Positioner sideOffset={4} align="end" className="ui:z-50">
          <BaseMenu.Popup
            className={cx(
              "ui:box-border ui:min-w-40 ui:rounded-control ui:border ui:border-border ui:bg-surface ui:p-1 ui:font-sans ui:text-body ui:text-foreground ui:shadow-dialog ui:outline-none ui:transition-opacity ui:data-starting-style:opacity-0 ui:data-ending-style:opacity-0",
              className,
            )}
          >
            {children}
          </BaseMenu.Popup>
        </BaseMenu.Positioner>
      </BaseMenu.Portal>
    </BaseMenu.Root>
  );
}

const itemClass = (tone: "neutral" | "danger"): string =>
  cx(
    "ui:flex ui:h-8 ui:cursor-default ui:items-center ui:gap-2 ui:rounded-control ui:px-2 ui:outline-none",
    tone === "danger" ? "ui:text-danger ui:data-highlighted:bg-danger-subtle" : "ui:data-highlighted:bg-primary-subtle",
    "ui:data-disabled:cursor-not-allowed ui:data-disabled:opacity-50",
  );

export type MenuItemProps = ComponentProps<typeof BaseMenu.Item> & {
  /** 失効・削除など危険な操作は "danger" */
  tone?: "neutral" | "danger";
};

export function MenuItem({ tone = "neutral", className, ...props }: MenuItemProps): JSX.Element {
  return <BaseMenu.Item {...props} className={cx(itemClass(tone), typeof className === "string" && className)} />;
}

export type MenuLinkItemProps = ComponentProps<typeof BaseMenu.LinkItem> & {
  tone?: "neutral" | "danger";
};

/** リンクの項目。ルーターの Link は <MenuLinkItem render={<Link to="…" />}> で渡す */
export function MenuLinkItem({ tone = "neutral", className, ...props }: MenuLinkItemProps): JSX.Element {
  return <BaseMenu.LinkItem {...props} className={cx(itemClass(tone), typeof className === "string" && className)} />;
}

export type MenuSeparatorProps = ComponentProps<typeof Separator>;
export function MenuSeparator({ className, ...props }: MenuSeparatorProps): JSX.Element {
  return (
    <Separator
      {...props}
      className={cx("ui:-mx-1 ui:my-1 ui:h-px ui:bg-border", typeof className === "string" && className)}
    />
  );
}
