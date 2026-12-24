"use client";
import { Field as BaseField } from "@base-ui/react/field";
import type { ComponentProps, JSX } from "react";
import { cx } from "../cx";
import { controlSurfaceClass, Field, type FieldProps } from "./Field";

export type TextareaProps = Omit<ComponentProps<"textarea">, "children" | "className"> &
  Pick<FieldProps, "label" | "description" | "error" | "className"> & {
    /** 表示する行数 (既定 3) */
    rows?: number;
  };

export function Textarea({
  label,
  description,
  error,
  name,
  disabled,
  className,
  rows = 3,
  ...props
}: TextareaProps): JSX.Element {
  return (
    <Field label={label} description={description} error={error} name={name} disabled={disabled} className={className}>
      <BaseField.Control
        render={<textarea {...props} rows={rows} />}
        className={cx(controlSurfaceClass, "ui:py-1.5 ui:resize-y")}
      />
    </Field>
  );
}
