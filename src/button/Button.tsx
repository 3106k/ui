"use client";
import { Button as BaseButton } from "@base-ui/react/button";
import type { ComponentProps, JSX } from "react";
import { cx } from "../cx";
import { Spinner } from "../spinner/Spinner";

// preflight なしの利用側ではブラウザ既定の border (outset) が出るので、全 variant で style・幅・色を明示する
const variants = {
  primary: "ui:border-0 ui:border-solid ui:bg-primary ui:text-primary-foreground ui:hover:opacity-90",
  secondary: "ui:border ui:border-solid ui:border-border ui:bg-surface ui:text-foreground ui:hover:bg-surface-muted",
  // 枠も地もなく、ホバーでだけ地が出る。サイドバーやヘッダーに置く、控えめな操作 (アカウント・テナントの切り替え) 向け
  ghost: "ui:border-0 ui:border-solid ui:bg-transparent ui:text-foreground ui:hover:bg-surface-muted",
  danger: "ui:border-0 ui:border-solid ui:bg-danger ui:text-danger-foreground ui:hover:opacity-90",
} as const;

export type ButtonVariant = keyof typeof variants;

// md は 32px (IconButton の md と同じ)、sm は 24px (IconButton の sm と同じ。表の行の中などに置く)
const sizes = {
  md: "ui:h-8 ui:px-3.5 ui:text-body",
  sm: "ui:h-6 ui:px-2.5 ui:text-caption",
} as const;

export type ButtonSize = keyof typeof sizes;

/** Button と ButtonLink が共有する見た目 */
export function buttonClass(variant: ButtonVariant, busy = false, size: ButtonSize = "md"): string {
  return cx(
    "ui:box-border ui:inline-flex ui:items-center ui:justify-center ui:gap-2 ui:rounded-control ui:font-sans ui:font-semibold",
    sizes[size],
    "ui:focus-visible:outline-2 ui:focus-visible:outline-offset-2 ui:focus-visible:outline-primary",
    // 処理中 (busy) は薄くせず、押せないことはカーソルで示す
    busy ? "ui:relative ui:cursor-progress" : "ui:data-disabled:cursor-not-allowed ui:data-disabled:opacity-50",
    variants[variant],
  );
}

export type ButtonProps = ComponentProps<typeof BaseButton> & {
  variant?: ButtonVariant;
  /** md は高さ 32px (既定)、sm は 24px。IconButton の size と同じ高さ */
  size?: ButtonSize;
  /** 処理中。Spinner を出し、押せなくし (フォーカスは残る)、aria-busy を付ける。幅は変わらない (文字は透明にして場所だけ残す) */
  loading?: boolean;
};

export function Button({
  variant = "primary",
  size = "md",
  loading,
  disabled,
  className,
  children,
  ...props
}: ButtonProps): JSX.Element {
  // disabled が重なったら disabled を優先する (見た目も振る舞いも disabled のまま)
  const busy = loading && !disabled;
  return (
    <BaseButton
      {...props}
      disabled={disabled || busy}
      focusableWhenDisabled={props.focusableWhenDisabled ?? (busy ? true : undefined)}
      aria-busy={busy || props["aria-busy"]}
      className={cx(
        // disabled と重なるときは disabled の見た目
        buttonClass(variant, busy, size),
        typeof className === "string" && className,
      )}
    >
      {busy ? (
        <>
          {/* opacity-0: 読み上げのボタン名は残し、幅も保つ */}
          <span className="ui:inline-flex ui:items-center ui:gap-2 ui:opacity-0">{children}</span>
          <Spinner
            role="presentation"
            label=""
            className="ui:absolute ui:inset-0 ui:items-center ui:justify-center ui:[&_circle]:stroke-current ui:[&_circle]:opacity-30 ui:[&_svg]:text-current"
          />
        </>
      ) : (
        children
      )}
    </BaseButton>
  );
}
