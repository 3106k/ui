"use client";
import { Input } from "@base-ui/react/input";
import type { ComponentProps, JSX } from "react";
import { cx } from "../cx";
import { controlClass, Field, type FieldProps } from "./Field";

export type TextFieldProps = Omit<ComponentProps<typeof Input>, "children"> &
  Pick<FieldProps, "label" | "description" | "error">;

export function TextField({
  label,
  description,
  error,
  name,
  disabled,
  className,
  ...props
}: TextFieldProps): JSX.Element {
  return (
    <Field label={label} description={description} error={error} name={name} disabled={disabled}>
      <Input {...props} className={cx(controlClass, typeof className === "string" && className)} />
    </Field>
  );
}
