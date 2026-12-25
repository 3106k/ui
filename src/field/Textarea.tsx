"use client";
import { Field as BaseField } from "@base-ui/react/field";
import type { ComponentProps, JSX } from "react";
import { cx } from "../cx";
import { controlSurface, controlSurfaceClass, Field, type FieldProps } from "./Field";

export type TextareaProps = Omit<ComponentProps<typeof BaseField.Control>, "children" | "className" | "render"> &
  Pick<FieldProps, "label" | "description" | "error" | "className"> & {
    /** 表示する行数 (既定 3) */
    rows?: number;
    /** 等幅フォント (SQL・JSON の入力用) */
    mono?: boolean;
  };

export function Textarea({
  label,
  description,
  error,
  name,
  disabled,
  required,
  className,
  rows = 3,
  mono,
  ...props
}: TextareaProps): JSX.Element {
  return (
    <Field
      label={label}
      description={description}
      error={error}
      name={name}
      disabled={disabled}
      required={required}
      className={className}
    >
      <BaseField.Control
        {...props}
        required={required}
        aria-required={required || undefined}
        render={<textarea rows={rows} />}
        className={cx(mono ? controlSurface("ui:font-mono") : controlSurfaceClass, "ui:py-1.5 ui:resize-y")}
      />
    </Field>
  );
}
