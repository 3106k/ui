"use client";
import { Field as BaseField } from "@base-ui/react/field";
import { Fieldset } from "@base-ui/react/fieldset";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import type { JSX, ReactNode } from "react";
import { cx } from "../cx";
import type { FieldProps } from "../field/Field";
import { choiceDescriptionClass, choiceFocusClass, choiceLabelClass } from "./shared";

export type RadioOption = {
  value: string;
  label: ReactNode;
  /** 項目ごとの補足文 */
  description?: ReactNode;
  disabled?: boolean;
};

export type RadioGroupProps = Pick<
  FieldProps,
  "label" | "description" | "error" | "name" | "disabled" | "className"
> & {
  /** 縦に並べる。グループの補足文・エラー文は、Base UI の Field の仕様で各項目の説明にも重ねて読まれる */
  options: readonly RadioOption[];
  required?: boolean;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
};

export function RadioGroup({
  label,
  description,
  error,
  name,
  disabled,
  className,
  required,
  options,
  value,
  defaultValue,
  onValueChange,
}: RadioGroupProps): JSX.Element {
  return (
    <BaseField.Root
      name={name}
      disabled={disabled}
      invalid={error ? true : undefined}
      className={cx("ui:flex ui:flex-col ui:gap-1 ui:font-sans ui:text-body ui:text-foreground", className)}
    >
      <Fieldset.Root
        disabled={disabled}
        render={
          <BaseRadioGroup
            required={required}
            value={value}
            defaultValue={defaultValue}
            onValueChange={(v) => onValueChange?.(v as string)}
          />
        }
        className="ui:flex ui:flex-col ui:gap-2"
      >
        <Fieldset.Legend className="ui:mb-1 ui:text-caption ui:font-semibold ui:data-disabled:opacity-50">
          {label}
        </Fieldset.Legend>
        {options.map((o) => (
          <BaseField.Item key={o.value} disabled={o.disabled} className="ui:flex ui:flex-col ui:gap-0.5">
            <BaseField.Label className={choiceLabelClass}>
              <Radio.Root
                value={o.value}
                className={cx(
                  "ui:box-border ui:flex ui:size-4 ui:flex-none ui:items-center ui:justify-center ui:rounded-full ui:border ui:border-muted ui:bg-surface",
                  "ui:data-checked:border-primary ui:data-invalid:border-danger",
                  choiceFocusClass,
                )}
              >
                <Radio.Indicator keepMounted={false} className="ui:size-2 ui:rounded-full ui:bg-primary" />
              </Radio.Root>
              {o.label}
            </BaseField.Label>
            {o.description && (
              <BaseField.Description className={cx(choiceDescriptionClass, "ui:pl-6")}>
                {o.description}
              </BaseField.Description>
            )}
          </BaseField.Item>
        ))}
      </Fieldset.Root>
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
