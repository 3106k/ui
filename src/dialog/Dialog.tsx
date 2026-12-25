"use client";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import type { JSX, ReactElement, ReactNode } from "react";

export type DialogProps = {
  /** 開くきっかけになる要素。Button などをそのまま渡す。省略すると open / onOpenChange だけで開閉する (メニューの項目など別の場所から開くとき) */
  trigger?: ReactElement;
  title: ReactNode;
  description?: ReactNode;
  /** 下部のボタン列。閉じるボタンは <DialogClose> で包む */
  footer?: ReactNode;
  children?: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export function Dialog({
  trigger,
  title,
  description,
  footer,
  children,
  open,
  onOpenChange,
}: DialogProps): JSX.Element {
  return (
    <BaseDialog.Root open={open} onOpenChange={onOpenChange}>
      {trigger && <BaseDialog.Trigger render={trigger} />}
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className="ui:fixed ui:inset-0 ui:bg-scrim ui:transition-opacity ui:data-starting-style:opacity-0 ui:data-ending-style:opacity-0" />
        <BaseDialog.Popup className="ui:box-border ui:fixed ui:top-1/2 ui:left-1/2 ui:w-[min(32rem,calc(100vw-2rem))] ui:-translate-x-1/2 ui:-translate-y-1/2 ui:rounded-card ui:border ui:border-border ui:bg-surface ui:p-5 ui:font-sans ui:text-body ui:text-foreground ui:shadow-dialog ui:transition-all ui:data-starting-style:scale-95 ui:data-starting-style:opacity-0 ui:data-ending-style:opacity-0">
          <BaseDialog.Title className="ui:text-title ui:font-semibold">{title}</BaseDialog.Title>
          {description && (
            <BaseDialog.Description className="ui:mt-2 ui:text-muted">{description}</BaseDialog.Description>
          )}
          {children && <div className="ui:mt-4">{children}</div>}
          {footer && <div className="ui:mt-4 ui:flex ui:justify-end ui:gap-2">{footer}</div>}
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}

export const DialogClose: typeof BaseDialog.Close = BaseDialog.Close;
