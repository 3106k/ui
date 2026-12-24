"use client";
import { Meter as BaseMeter } from "@base-ui/react/meter";
import { Progress as BaseProgress } from "@base-ui/react/progress";
import type { ComponentProps, JSX, ReactNode } from "react";
import { cx } from "../cx";

const track =
  "ui:h-2 ui:w-full ui:overflow-hidden ui:rounded-full ui:bg-surface-muted ui:ring-1 ui:ring-border ui:ring-inset";
const row = "ui:flex ui:items-baseline ui:justify-between ui:gap-3 ui:text-body ui:text-foreground";

export type ProgressProps = Omit<ComponentProps<typeof BaseProgress.Root>, "children" | "value"> & {
  /** 見出し (進捗バーの名前になる) */
  label: ReactNode;
  /** 現在値 (min〜max、既定 0〜100)。null で不定 (いつ終わるか分からない処理) */
  value: number | null;
  /** 値を % などで右に表示する (既定 true)。不定のときは出さない */
  showValue?: boolean;
};

/** 進捗。決まった進捗は value、不定は value={null}。変化は読み上げ側 (progressbar) が扱う */
export function Progress({ label, value, showValue = true, className, ...props }: ProgressProps): JSX.Element {
  return (
    <BaseProgress.Root
      {...props}
      value={value}
      className={cx("ui:flex ui:flex-col ui:gap-1.5 ui:font-sans", typeof className === "string" && className)}
    >
      <div className={row}>
        <BaseProgress.Label className="ui:font-semibold">{label}</BaseProgress.Label>
        {showValue && value != null && <BaseProgress.Value />}
      </div>
      <BaseProgress.Track className={track}>
        <BaseProgress.Indicator className="ui:block ui:h-full ui:rounded-full ui:bg-primary ui:transition-[width] ui:duration-200 ui:data-indeterminate:w-1/3 ui:data-indeterminate:animate-pulse ui:motion-reduce:transition-none ui:motion-reduce:animate-none" />
      </BaseProgress.Track>
    </BaseProgress.Root>
  );
}

const meterTones = { success: "ui:bg-success", warning: "ui:bg-warning", danger: "ui:bg-danger" } as const;
export type MeterTone = keyof typeof meterTones;

export type MeterProps = Omit<ComponentProps<typeof BaseMeter.Root>, "children"> & {
  /** 見出し (メーターの名前になる) */
  label: ReactNode;
  /** 使用量の割合などの色。バーの色だけに使い、文字には使わない (warning の amber は文字に不向き)。既定は primary */
  tone?: MeterTone;
};

/** 使用量など、範囲の中での割合 (進捗ではない)。値は右に表示する */
export function Meter({ label, tone, className, ...props }: MeterProps): JSX.Element {
  return (
    <BaseMeter.Root
      {...props}
      className={cx("ui:flex ui:flex-col ui:gap-1.5 ui:font-sans", typeof className === "string" && className)}
    >
      <div className={row}>
        <BaseMeter.Label className="ui:font-semibold">{label}</BaseMeter.Label>
        <BaseMeter.Value />
      </div>
      <BaseMeter.Track className={track}>
        <BaseMeter.Indicator
          className={cx(
            "ui:block ui:h-full ui:rounded-full ui:transition-[width] ui:duration-200",
            tone ? meterTones[tone] : "ui:bg-primary",
          )}
        />
      </BaseMeter.Track>
    </BaseMeter.Root>
  );
}
