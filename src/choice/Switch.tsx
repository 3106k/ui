"use client";
import { Field as BaseField } from "@base-ui/react/field";
import { Switch as BaseSwitch } from "@base-ui/react/switch";
import type { JSX, ReactNode } from "react";
import { cx } from "../cx";
import type { FieldProps } from "../field/Field";
import { choiceDescriptionClass, choiceFocusClass, choiceLabelClass } from "./shared";

export type SwitchProps = Pick<FieldProps, "description" | "error" | "name" | "disabled" | "className"> & {
  label: ReactNode;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  required?: boolean;
};

export function Switch({
  label,
  description,
  error,
  name,
  disabled,
  className,
  checked,
  defaultChecked,
  onCheckedChange,
  required,
}: SwitchProps): JSX.Element {
  return (
    <BaseField.Root
      name={name}
      disabled={disabled}
      invalid={error ? true : undefined}
      className={cx("ui:flex ui:flex-col ui:gap-0.5 ui:font-sans ui:text-foreground", className)}
    >
      <BaseField.Label className={choiceLabelClass}>
        <BaseSwitch.Root
          checked={checked}
          defaultChecked={defaultChecked}
          onCheckedChange={onCheckedChange}
          required={required}
          className={cx(
            "ui:box-border ui:flex ui:h-5 ui:w-9 ui:flex-none ui:items-center ui:rounded-full ui:border ui:border-muted ui:bg-surface-muted ui:p-0.5",
            "ui:data-checked:border-primary ui:data-checked:bg-primary",
            choiceFocusClass,
          )}
        >
          <BaseSwitch.Thumb className="ui:size-3.5 ui:rounded-full ui:bg-muted ui:transition-transform ui:data-checked:translate-x-4 ui:data-checked:bg-primary-foreground" />
        </BaseSwitch.Root>
        {label}
      </BaseField.Label>
      {description && (
        <BaseField.Description className={cx(choiceDescriptionClass, "ui:pl-11")}>{description}</BaseField.Description>
      )}
      {error && (
        <BaseField.Error match className="ui:pl-11 ui:text-caption ui:text-danger">
          {error}
        </BaseField.Error>
      )}
    </BaseField.Root>
  );
}
