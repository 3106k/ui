"use client";
import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import type { JSX, ReactElement, ReactNode } from "react";
import { cx } from "../cx";

export type TooltipProps = {
  /** 説明を付ける要素 (アイコンだけの Button など)。hover とフォーカスで出る */
  trigger: ReactElement;
  content: ReactNode;
  side?: "top" | "bottom" | "left" | "right";
  /** ポップアップの外枠に付く */
  className?: string;
};

/** 補足用。操作に必須の情報は入れない (タッチでは出ない)。アイコンだけのボタンには別途 aria-label を付ける */
export function Tooltip({ trigger, content, side = "top", className }: TooltipProps): JSX.Element {
  return (
    <BaseTooltip.Root>
      <BaseTooltip.Trigger render={trigger} />
      <BaseTooltip.Portal>
        <BaseTooltip.Positioner side={side} sideOffset={8} className="ui:z-50">
          <BaseTooltip.Popup
            className={cx(
              "ui:max-w-64 ui:rounded-control ui:bg-foreground ui:px-2 ui:py-1 ui:font-sans ui:text-caption ui:text-surface ui:transition-opacity ui:data-starting-style:opacity-0 ui:data-ending-style:opacity-0",
              className,
            )}
          >
            {content}
          </BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    </BaseTooltip.Root>
  );
}
