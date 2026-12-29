"use client";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { type JSX, useId } from "react";
import { IconButton } from "../button/IconButton";
import { cx } from "../cx";
import type { DialogProps } from "../dialog/Dialog";
import { useMessages } from "../i18n/UIProvider";
import { drawerBackdropClass, drawerPopupClass } from "./shared";

export type DrawerProps = DialogProps & {
  /** 閉じるボタンの aria-label */
  closeLabel?: string;
};

export { DialogClose as DrawerClose } from "../dialog/Dialog";

export function Drawer({
  trigger,
  title,
  description,
  closeLabel,
  footer,
  children,
  open,
  onOpenChange,
}: DrawerProps): JSX.Element {
  const { drawer } = useMessages();
  const titleId = useId();
  return (
    <BaseDialog.Root open={open} onOpenChange={onOpenChange}>
      {trigger && <BaseDialog.Trigger render={trigger} />}
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className={drawerBackdropClass} />
        <BaseDialog.Popup
          className={cx(
            drawerPopupClass,
            "ui:right-0 ui:flex ui:w-full ui:flex-col ui:bg-surface ui:data-starting-style:translate-x-full ui:data-ending-style:translate-x-full ui:sm:w-[30rem]",
          )}
        >
          <div className="ui:flex ui:shrink-0 ui:items-start ui:justify-between ui:gap-3 ui:border-0 ui:border-b ui:border-solid ui:border-border ui:px-5 ui:py-4">
            <div className="ui:min-w-0 ui:wrap-break-word">
              <BaseDialog.Title id={titleId} className="ui:m-0 ui:text-title ui:font-semibold">
                {title}
              </BaseDialog.Title>
              {description && (
                <BaseDialog.Description className="ui:mt-2 ui:mb-0 ui:text-muted">{description}</BaseDialog.Description>
              )}
            </div>
            <BaseDialog.Close render={<IconButton aria-label={closeLabel ?? drawer.close} />}>
              <span aria-hidden="true" className="ui:text-heading">
                ×
              </span>
            </BaseDialog.Close>
          </div>
          {/* biome-ignore lint/a11y/useSemanticElements: スクロール領域の div に明示的なランドマークを付ける */}
          <div
            role="region"
            aria-labelledby={titleId}
            // 本文に操作要素がなくてもキーボードでスクロールできるようにする
            tabIndex={children ? 0 : undefined}
            className="ui:min-h-0 ui:flex-1 ui:overflow-y-auto ui:overscroll-contain ui:p-5 ui:focus-visible:outline-2 ui:focus-visible:-outline-offset-2 ui:focus-visible:outline-primary"
          >
            {children}
          </div>
          {footer && (
            <div className="ui:flex ui:shrink-0 ui:flex-wrap ui:justify-end ui:gap-2 ui:border-0 ui:border-t ui:border-solid ui:border-border ui:px-5 ui:py-4">
              {footer}
            </div>
          )}
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}
