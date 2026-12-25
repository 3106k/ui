"use client";
import { NumberField as BaseNumberField } from "@base-ui/react/number-field";
import { type JSX, type ReactNode, useId } from "react";
import { controlClass, Field, type FieldProps } from "../field/Field";
import { useIntlLocale, useMessages } from "../i18n/UIProvider";

export type NumberFieldProps = Pick<
  FieldProps,
  "label" | "description" | "error" | "name" | "disabled" | "className"
> & {
  value?: number | null;
  defaultValue?: number;
  onValueChange?: (value: number | null) => void;
  min?: number;
  max?: number;
  step?: number;
  required?: boolean;
  placeholder?: string;
  /** 入力欄の右に出す単位 (「回」「GB」など) */
  unit?: ReactNode;
  /** 増減ボタンの aria-label */
  incrementLabel?: string;
  decrementLabel?: string;
  /** 入力欄の aria-roledescription (読み上げ用) */
  roleDescriptionLabel?: string;
  /** 数値整形の locale。省略すると UIProvider の locale (無ければブラウザの既定) */
  locale?: string;
  /** 数値整形 (Intl.NumberFormat のオプション)。桁区切りを外すなら `{ useGrouping: false }` */
  format?: Intl.NumberFormatOptions;
};

const stepperClass =
  "ui:flex ui:h-8 ui:w-8 ui:flex-none ui:items-center ui:justify-center ui:border ui:border-solid ui:border-border ui:bg-surface ui:text-foreground ui:hover:bg-surface-muted ui:focus-visible:outline-2 ui:focus-visible:outline-offset-2 ui:focus-visible:outline-primary ui:disabled:cursor-not-allowed ui:disabled:opacity-50";

export function NumberField({
  label,
  description,
  error,
  name,
  disabled,
  className,
  value,
  defaultValue,
  onValueChange,
  min,
  max,
  step,
  required,
  placeholder,
  unit,
  incrementLabel,
  decrementLabel,
  roleDescriptionLabel,
  locale,
  format,
}: NumberFieldProps): JSX.Element {
  const unitId = useId();
  const m = useMessages().numberField;
  const providerLocale = useIntlLocale();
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
      <BaseNumberField.Root
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
        min={min}
        max={max}
        step={step}
        required={required}
        locale={locale ?? providerLocale}
        format={format}
      >
        <BaseNumberField.Group className="ui:flex ui:items-center">
          <BaseNumberField.Decrement
            aria-label={decrementLabel ?? m.decrement}
            className={`${stepperClass} ui:rounded-l-control`}
          >
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
              <path d="M2.5 6h7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </BaseNumberField.Decrement>
          <BaseNumberField.Input
            placeholder={placeholder}
            aria-required={required || undefined}
            aria-roledescription={roleDescriptionLabel ?? m.roleDescription}
            aria-describedby={unit != null ? unitId : undefined}
            className={`${controlClass} ui:min-w-0 ui:flex-1 ui:rounded-none ui:border-x-0 ui:text-center ui:tabular-nums`}
          />
          <BaseNumberField.Increment
            aria-label={incrementLabel ?? m.increment}
            className={`${stepperClass} ui:rounded-r-control`}
          >
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
              <path d="M2.5 6h7M6 2.5v7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </BaseNumberField.Increment>
          {unit != null && (
            <span id={unitId} className="ui:ml-2 ui:flex-none ui:text-muted">
              {unit}
            </span>
          )}
        </BaseNumberField.Group>
      </BaseNumberField.Root>
    </Field>
  );
}
