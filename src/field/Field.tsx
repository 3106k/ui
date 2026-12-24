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
  className?: string;
  /** 入力部品 (Input / Select など Base UI の Field に参加するもの) */
  children: ReactNode;
};

export function Field({ label, description, error, name, disabled, className, children }: FieldProps): JSX.Element {
  return (
    <BaseField.Root
      name={name}
      disabled={disabled}
      invalid={error ? true : undefined}
      className={cx("ui:flex ui:flex-col ui:gap-1 ui:font-sans ui:text-body ui:text-foreground", className)}
    >
      <BaseField.Label className="ui:text-caption ui:font-semibold ui:data-disabled:opacity-50">
        {label}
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

/** 入力欄・セレクトのトリガー・複数行入力で共有する見た目 (高さは含まない) */
export const controlSurfaceClass: string = cx(
  "ui:box-border ui:w-full ui:rounded-control ui:border ui:border-solid ui:border-border ui:bg-surface ui:px-2.5 ui:font-sans ui:text-body ui:text-foreground",
  "ui:placeholder:text-muted",
  "ui:focus-visible:outline-2 ui:focus-visible:outline-offset-2 ui:focus-visible:outline-primary",
  "ui:data-invalid:border-danger",
  "ui:data-disabled:cursor-not-allowed ui:data-disabled:opacity-50",
);

/** 1 行の入力欄・セレクトのトリガー */
export const controlClass: string = cx("ui:h-8", controlSurfaceClass);
