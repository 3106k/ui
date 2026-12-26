"use client";
import { Popover as BasePopover } from "@base-ui/react/popover";
import type { JSX, ReactElement, ReactNode } from "react";
import { cx } from "../cx";
import { useMessages } from "../i18n/UIProvider";

export type PopoverProps = {
  /** 開くきっかけになる要素。Button などをそのまま渡す */
  trigger: ReactElement;
  title: ReactNode;
  children?: ReactNode;
  /** 閉じるボタンの aria-label */
  closeLabel?: string;
  /** ポップアップの外枠に付く */
  className?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export function Popover({
  trigger,
  title,
  children,
  closeLabel,
  className,
  open,
  onOpenChange,
}: PopoverProps): JSX.Element {
  const m = useMessages();
  return (
    <BasePopover.Root open={open} onOpenChange={onOpenChange}>
      <BasePopover.Trigger render={trigger} />
      <BasePopover.Portal>
        <BasePopover.Positioner sideOffset={8} className="ui:z-50">
          <BasePopover.Popup
            className={cx(
              "ui:box-border ui:w-72 ui:rounded-card ui:border ui:border-border ui:bg-surface ui:p-4 ui:font-sans ui:text-body ui:text-foreground ui:shadow-dialog ui:outline-none ui:transition-opacity ui:data-starting-style:opacity-0 ui:data-ending-style:opacity-0",
              className,
            )}
          >
            <div className="ui:flex ui:items-start ui:justify-between ui:gap-2">
              <BasePopover.Title className="ui:text-title ui:font-semibold">{title}</BasePopover.Title>
              <BasePopover.Close
                aria-label={closeLabel ?? m.popover.close}
                className="ui:-mt-1 ui:-mr-1 ui:inline-flex ui:size-7 ui:flex-none ui:items-center ui:justify-center ui:rounded-control ui:border-0 ui:bg-transparent ui:text-muted ui:hover:bg-surface-muted ui:focus-visible:outline-2 ui:focus-visible:outline-primary"
              >
                <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                  <path d="M2.5 2.5l7 7M9.5 2.5l-7 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </BasePopover.Close>
            </div>
            {children && <div className="ui:mt-2">{children}</div>}
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
}
