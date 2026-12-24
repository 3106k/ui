import { cx } from "../cx";

/** チェックボックス・ラジオ・スイッチの 1 行 (コントロール + ラベル) */
export const choiceLabelClass: string = cx(
  "ui:flex ui:cursor-pointer ui:items-center ui:gap-2 ui:text-body ui:data-disabled:cursor-not-allowed ui:data-disabled:opacity-50",
);

/** 項目ごとの補足文。字下げはコントロールの幅 + gap に合わせて呼び出し側で足す (16px → pl-6、スイッチ 36px → pl-11) */
export const choiceDescriptionClass: string = "ui:text-caption ui:text-muted";

export const choiceFocusClass: string =
  "ui:focus-visible:outline-2 ui:focus-visible:outline-offset-2 ui:focus-visible:outline-primary";
