"use client";
import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import type { ComponentProps, JSX } from "react";
import { cx } from "../cx";

// 切り替え系。左右キーでタブ間のフォーカス移動、Enter / Space で切り替え (Base UI の既定)。
// インジケーター (下線) は選択中のタブに追従する

export type TabsProps = ComponentProps<typeof BaseTabs.Root>;
export function Tabs({ className, ...props }: TabsProps): JSX.Element {
  return (
    <BaseTabs.Root
      {...props}
      className={cx("ui:font-sans ui:text-body ui:text-foreground", typeof className === "string" && className)}
    />
  );
}

export type TabsListProps = ComponentProps<typeof BaseTabs.List>;
/** タブの並び。aria-label で名前を付ける */
export function TabsList({ className, children, ...props }: TabsListProps): JSX.Element {
  return (
    <BaseTabs.List
      {...props}
      className={cx(
        "ui:relative ui:flex ui:gap-1 ui:border-b ui:border-border",
        typeof className === "string" && className,
      )}
    >
      {children}
      <BaseTabs.Indicator className="ui:absolute ui:-bottom-px ui:left-(--active-tab-left) ui:h-0.5 ui:w-(--active-tab-width) ui:bg-primary ui:transition-[left,width]" />
    </BaseTabs.List>
  );
}

export type TabsTabProps = ComponentProps<typeof BaseTabs.Tab>;
export function TabsTab({ className, ...props }: TabsTabProps): JSX.Element {
  return (
    <BaseTabs.Tab
      {...props}
      className={cx(
        "ui:h-9 ui:cursor-default ui:border-0 ui:bg-transparent ui:px-3 ui:font-sans ui:text-body ui:font-semibold ui:text-muted ui:hover:text-foreground ui:data-active:text-primary",
        "ui:focus-visible:outline-2 ui:focus-visible:-outline-offset-2 ui:focus-visible:outline-primary",
        "ui:data-disabled:cursor-not-allowed ui:data-disabled:opacity-50",
        typeof className === "string" && className,
      )}
    />
  );
}

export type TabsPanelProps = ComponentProps<typeof BaseTabs.Panel>;
export function TabsPanel({ className, ...props }: TabsPanelProps): JSX.Element {
  return (
    <BaseTabs.Panel
      {...props}
      className={cx(
        "ui:pt-4 ui:focus-visible:outline-2 ui:focus-visible:outline-offset-2 ui:focus-visible:outline-primary",
        typeof className === "string" && className,
      )}
    />
  );
}
