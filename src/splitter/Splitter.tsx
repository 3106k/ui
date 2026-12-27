"use client";
import type { JSX, KeyboardEvent, PointerEvent } from "react";
import { useRef } from "react";
import { cx } from "../cx";

export type SplitterProps = {
  /** 動かす側のパネルの幅 (px)。値の保存は利用側 (制御コンポーネント) */
  value: number;
  /** ドラッグ・キー・ダブルクリックのたびに、min / max に収めた値で呼ぶ */
  onChange: (value: number) => void;
  min: number;
  max: number;
  /** ダブルクリック / Enter で戻す値 (標準の幅)。省くと戻せない */
  defaultValue?: number;
  /** 動かすパネルが仕切りのどちら側か。"start" は左 (右へ引くと広がる)、"end" は右 (左へ引くと広がる) */
  side?: "start" | "end";
  /** ← → の 1 回の幅 (px)。Shift で 5 倍 */
  step?: number;
  /** 読み上げ用の名前 (必須) */
  "aria-label": string;
  /** 動かすパネルの id */
  "aria-controls"?: string;
  className?: string;
};

/** 幅を変えられる縦の仕切り。role="separator" の focusable な window splitter。 */
export function Splitter({
  value,
  onChange,
  min,
  max,
  defaultValue,
  side = "start",
  step = 16,
  className,
  ...aria
}: SplitterProps): JSX.Element {
  const drag = useRef<{ id: number; x: number; start: number } | null>(null);
  const clamp = (v: number) => Math.min(max, Math.max(min, Math.round(v)));
  const now = clamp(value); // 範囲外の value (保存値の復元後に max を下げた等) でも、表示と起点は範囲内
  const set = (v: number) => {
    const next = clamp(v);
    if (next !== value) onChange(next);
  };
  const dir = side === "start" ? 1 : -1;

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return; // ブラウザのショートカットを止めない
    const d = step * (e.shiftKey ? 5 : 1);
    const key = e.key;
    if (key === "ArrowLeft") set(now - dir * d);
    else if (key === "ArrowRight") set(now + dir * d);
    else if (key === "Home") set(min);
    else if (key === "End") set(max);
    else if (key === "Enter" && defaultValue !== undefined) set(defaultValue);
    else return;
    e.preventDefault();
  };
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || drag.current) return; // 2 本目の指などは無視
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.focus();
    drag.current = { id: e.pointerId, x: e.clientX, start: now };
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (drag.current?.id === e.pointerId) set(drag.current.start + dir * (e.clientX - drag.current.x));
  };
  const end = (e: PointerEvent<HTMLDivElement>) => {
    if (drag.current?.id === e.pointerId) drag.current = null;
  };

  return (
    // biome-ignore lint/a11y/useSemanticElements: focusable な separator (window splitter) は <hr> では作れない
    <div
      {...aria}
      role="separator"
      aria-orientation="vertical"
      aria-valuenow={now}
      aria-valuemin={min}
      aria-valuemax={max}
      tabIndex={0}
      onKeyDown={onKeyDown}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={end}
      onPointerCancel={end}
      onDoubleClick={() => defaultValue !== undefined && set(defaultValue)}
      className={cx(
        "ui:group ui:relative ui:z-10 ui:-mx-[5px] ui:w-[11px] ui:shrink-0 ui:cursor-col-resize ui:touch-none ui:select-none ui:outline-none",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="ui:absolute ui:inset-y-0 ui:left-[5px] ui:w-px ui:bg-border ui:transition-colors ui:group-hover:bg-primary ui:group-focus-visible:bg-primary ui:group-focus-visible:outline-2 ui:group-focus-visible:outline-primary"
      />
    </div>
  );
}
