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

export type MenuRadioGroupProps = {
  /** 選択中の値 (制御) */
  value?: string;
  /** 選択中の初期値 (非制御) */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** <MenuRadioItem> */
  children: ReactNode;
  className?: string;
};

/** 「選択中」の項目の群。value / onValueChange で選択を持つ。中に <MenuRadioItem> を並べる (テナントやテーマの切り替え) */
export function MenuRadioGroup({ onValueChange, className, ...props }: MenuRadioGroupProps): JSX.Element {
  return (
    <BaseMenu.RadioGroup {...props} onValueChange={(value) => onValueChange?.(value as string)} className={className} />
  );
}

export type MenuRadioItemProps = ComponentProps<typeof BaseMenu.RadioItem>;

/** 選択中の項目には左にチェックが付く (aria-checked)。選ぶとメニューは閉じる */
export function MenuRadioItem({ className, children, ...props }: MenuRadioItemProps): JSX.Element {
  return (
    <BaseMenu.RadioItem
      closeOnClick
      {...props}
      className={cx(itemClass("neutral"), typeof className === "string" && className)}
    >
      <span aria-hidden="true" className="ui:flex ui:h-4 ui:w-4 ui:flex-none ui:items-center ui:justify-center">
        <BaseMenu.RadioItemIndicator>
          <svg
            aria-hidden="true"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m5 12 5 5L20 7" />
          </svg>
        </BaseMenu.RadioItemIndicator>
      </span>
      {children}
    </BaseMenu.RadioItem>
  );
}
