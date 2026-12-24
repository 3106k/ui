"use client";
import { Input } from "@base-ui/react/input";
import type { ComponentProps, JSX } from "react";
import { controlClass, Field, type FieldProps } from "./Field";

export type TextFieldProps = Omit<ComponentProps<typeof Input>, "children" | "className"> &
  Pick<FieldProps, "label" | "description" | "error" | "className">;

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
    <Field label={label} description={description} error={error} name={name} disabled={disabled} className={className}>
      <Input {...props} className={controlClass} />
    </Field>
  );
}
