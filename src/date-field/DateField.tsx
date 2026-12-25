"use client";
import { Input } from "@base-ui/react/input";
import type { ComponentProps, JSX } from "react";
import { controlClass, Field, type FieldProps } from "../field/Field";

/** value / min / max は "YYYY-MM-DD" */
export type DateFieldProps = Omit<ComponentProps<typeof Input>, "children" | "className" | "type" | "placeholder"> &
  Pick<FieldProps, "label" | "description" | "error" | "className">;

export function DateField({
  label,
  description,
  error,
  name,
  disabled,
  required,
  className,
  ...props
}: DateFieldProps): JSX.Element {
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
      <Input
        {...props}
        required={required}
        aria-required={required || undefined}
        type="date"
        className={controlClass}
      />
    </Field>
  );
}
