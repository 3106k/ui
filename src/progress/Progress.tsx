"use client";
import { Meter as BaseMeter } from "@base-ui/react/meter";
import { Progress as BaseProgress } from "@base-ui/react/progress";
import type { ComponentProps, JSX, ReactNode } from "react";
import { cx } from "../cx";
import { useIntlLocale, useMessages } from "../i18n/UIProvider";

const track =
  "ui:h-2 ui:w-full ui:overflow-hidden ui:rounded-full ui:bg-surface-muted ui:ring-1 ui:ring-border ui:ring-inset";
const rowBase = "ui:flex ui:items-baseline ui:gap-3 ui:text-body ui:text-foreground";
const row = `${rowBase} ui:justify-between`;

export type ProgressProps = Omit<ComponentProps<typeof BaseProgress.Root>, "children" | "value"> & {
  /** 見出し (進捗バーの名前になる) */
  label: ReactNode;
  /** 現在値 (min〜max、既定 0〜100)。null で不定 (いつ終わるか分からない処理) */
  value: number | null;
  /** 値を % などで右に表示する (既定 true)。不定のときは出さない */
  showValue?: boolean;
  /** label を見た目からは隠す (読み上げには残る)。表のセルなど、見出しが別にあるところで使う */
  hideLabel?: boolean;
  /** 不定 (value={null}) のときの読み上げ文言 (aria-valuetext)。aria-valuetext を渡せばそちらが優先 */
  indeterminateLabel?: string;
};

/**
 * 進捗。決まった進捗は value、不定は value={null} (読み上げは既定で「処理中」。`indeterminateLabel` か `aria-valuetext` で変えられる。Provider の locale が数値整形にも使われる)。
 * 右の「40%」は format なしで value に % を付けて出る (aria-valuetext も同じ)。`format` は value そのものを
 * Intl.NumberFormat で整形する (percent なら 0〜1 を想定)。0〜100 で使うなら渡さない。
 */
export function Progress({
  label,
  value,
  showValue = true,
  hideLabel,
  indeterminateLabel,
  className,
  ...props
}: ProgressProps): JSX.Element {
  const m = useMessages();
  const locale = useIntlLocale();
  return (
    <BaseProgress.Root
      locale={locale}
      {...props}
      {...(value == null &&
        props["aria-valuetext"] == null && { "aria-valuetext": indeterminateLabel ?? m.progress.indeterminate })}
      value={value}
      className={cx("ui:flex ui:flex-col ui:gap-1.5 ui:font-sans", typeof className === "string" && className)}
    >
      {hideLabel ? (
        <>
          {/* 読み上げ用の名前。見える値があるときだけ行を作る (空の行だと gap の余白が残る) */}
          <BaseProgress.Label className="ui:sr-only">{label}</BaseProgress.Label>
          {showValue && value != null && (
            <div className={`${rowBase} ui:justify-end`}>
              <BaseProgress.Value />
            </div>
          )}
        </>
      ) : (
        <div className={row}>
          <BaseProgress.Label className="ui:font-semibold">{label}</BaseProgress.Label>
          {showValue && value != null && <BaseProgress.Value />}
        </div>
      )}
      <BaseProgress.Track data-slot="progress-track" className={track}>
        <BaseProgress.Indicator className="ui:block ui:h-full ui:rounded-full ui:bg-primary ui:transition-[width] ui:duration-200 ui:data-indeterminate:w-1/3 ui:data-indeterminate:animate-pulse ui:motion-reduce:transition-none ui:motion-reduce:animate-none" />
      </BaseProgress.Track>
    </BaseProgress.Root>
  );
}

// warning の amber は明るい地のトラックに 1.91:1 しかなく、バーの輪郭が 3:1 に届かない。
// amber の見た目は保ったまま、foreground 色 (ライト #14181f: トラックに 15:1 以上) の 1px の縁取りで輪郭を出す (Badge の三角と同じ考え方)
const meterTones = {
  success: "ui:bg-success",
  warning: "ui:bg-warning ui:ring-1 ui:ring-foreground ui:ring-inset",
  danger: "ui:bg-danger",
} as const;
export type MeterTone = keyof typeof meterTones;

export type MeterProps = Omit<ComponentProps<typeof BaseMeter.Root>, "children"> & {
  /** 見出し (メーターの名前になる) */
  label: ReactNode;
  /** 使用量の割合などの色。バーの色だけに使い、文字には使わない (warning の amber は文字に不向き)。既定は primary */
  tone?: MeterTone;
  /** 値を % で右に表示する (既定 true) */
  showValue?: boolean;
  /** 右に出す文字と aria-valuetext を、% の代わりに差し替える (例: "12,940 / 50,000")。value / min / max はそのまま */
  valueText?: string;
};

/**
 * 使用量など、範囲の中での割合 (進捗ではない)。
 * 右の「82%」は format なしで value に % を付けて出る。`format` は value そのものを整形する (percent なら 0〜1 を想定)。
 */
export function Meter({ label, tone, showValue = true, valueText, className, ...props }: MeterProps): JSX.Element {
  const locale = useIntlLocale();
  return (
    <BaseMeter.Root
      locale={locale}
      {...props}
      {...(valueText != null && { "aria-valuetext": valueText })}
      className={cx("ui:flex ui:flex-col ui:gap-1.5 ui:font-sans", typeof className === "string" && className)}
    >
      <div className={row}>
        <BaseMeter.Label className="ui:font-semibold">{label}</BaseMeter.Label>
        {showValue && (valueText != null ? <span>{valueText}</span> : <BaseMeter.Value />)}
      </div>
      <BaseMeter.Track className={track}>
        <BaseMeter.Indicator
          className={cx(
            "ui:block ui:h-full ui:rounded-full ui:transition-[width] ui:duration-200 ui:motion-reduce:transition-none",
            tone ? meterTones[tone] : "ui:bg-primary",
          )}
        />
      </BaseMeter.Track>
    </BaseMeter.Root>
  );
}
