"use client";
import { Field as BaseField } from "@base-ui/react/field";
import type { JSX, ReactNode } from "react";
import { cx } from "../cx";

export type FieldProps = {
  label: ReactNode;
  /** 補足文。aria-describedby で入力欄に結びつく */
  description?: ReactNode;
  /** エラー文。渡すと aria-invalid になり、aria-describedby で結びつく */
  error?: ReactNode;
  name?: string;
  disabled?: boolean;
  /** 必須の印 (見出しの「*」。読み上げには出さない) を付ける。入力側の required / aria-required は各部品が付ける */
  required?: boolean;
  /** 見出しを見た目だけ隠す (読み上げには残る)。表の中など、見出しを置けない所で使う */
  hideLabel?: boolean;
  className?: string;
  /** 入力部品 (Input / Select など Base UI の Field に参加するもの) */
  children: ReactNode;
};

export function Field({
  label,
  description,
  error,
  name,
  disabled,
  required,
  hideLabel,
  className,
  children,
}: FieldProps): JSX.Element {
  return (
    <BaseField.Root
      name={name}
      disabled={disabled}
      invalid={error ? true : undefined}
      className={cx("ui:flex ui:flex-col ui:gap-1 ui:font-sans ui:text-body ui:text-foreground", className)}
    >
      <BaseField.Label
        className={cx("ui:text-caption ui:font-semibold ui:data-disabled:opacity-50", hideLabel && "ui:sr-only")}
      >
        {label}
        {required && (
          <span aria-hidden="true" className="ui:ml-0.5 ui:text-danger">
            *
          </span>
        )}
      </BaseField.Label>
      {children}
      {description && (
        <BaseField.Description className="ui:text-caption ui:text-muted">{description}</BaseField.Description>
      )}
      {error && (
        <BaseField.Error match className="ui:text-caption ui:text-danger">
          {error}
        </BaseField.Error>
      )}
    </BaseField.Root>
  );
}

/** 入力欄・セレクトのトリガー・複数行入力で共有する見た目 (高さは含まない)。font / text は衝突しないよう、ここで選ぶ */
export function controlSurface(
  font: "ui:font-sans" | "ui:font-mono" = "ui:font-sans",
  text: "ui:text-body" | "ui:text-caption" = "ui:text-body",
): string {
  return cx(
    "ui:box-border ui:w-full ui:rounded-control ui:border ui:border-solid ui:border-border ui:bg-surface ui:px-2.5 ui:text-foreground",
    font,
    text,
    "ui:placeholder:text-muted",
    "ui:focus-visible:outline-2 ui:focus-visible:outline-offset-2 ui:focus-visible:outline-primary",
    "ui:data-invalid:border-danger",
    "ui:data-disabled:cursor-not-allowed ui:data-disabled:opacity-50",
  );
}

export const controlSurfaceClass: string = controlSurface();

/** 1 行の入力欄・セレクトのトリガー */
export const controlClass: string = cx("ui:h-8", controlSurfaceClass);

/** 高さの小さい (24px) セレクトのトリガー。表の中で使う */
export const controlSmClass: string = cx("ui:h-6", controlSurface("ui:font-sans", "ui:text-caption"));

/** 等幅の 1 行入力欄 (キー・リンクの表示用) */
export const controlMonoClass: string = cx("ui:h-8", controlSurface("ui:font-mono"));
