"use client";
import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { CheckboxGroup as BaseCheckboxGroup } from "@base-ui/react/checkbox-group";
import { Field as BaseField } from "@base-ui/react/field";
import { Fieldset } from "@base-ui/react/fieldset";
import { createContext, type JSX, type ReactNode, useContext } from "react";
import { cx } from "../cx";
import type { FieldProps } from "../field/Field";
import { choiceDescriptionClass, choiceFocusClass, choiceLabelClass } from "./shared";

const InGroup = createContext(false);

export type CheckboxProps = Pick<FieldProps, "description" | "name" | "disabled" | "className"> & {
  label: ReactNode;
  /** CheckboxGroup の中では項目の値 */
  value?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  /** 一部だけ選択された状態 (親チェックなど) */
  indeterminate?: boolean;
  required?: boolean;
};

export function Checkbox({
  label,
  description,
  name,
  disabled,
  className,
  value,
  checked,
  defaultChecked,
  onCheckedChange,
  indeterminate,
  required,
}: CheckboxProps): JSX.Element {
  const inGroup = useContext(InGroup);
  const Wrapper = inGroup ? BaseField.Item : BaseField.Root;
  return (
    <Wrapper
      disabled={disabled}
      {...(inGroup ? {} : { name })}
      className={cx("ui:flex ui:flex-col ui:gap-0.5 ui:font-sans ui:text-foreground", className)}
    >
      <BaseField.Label className={choiceLabelClass}>
        <BaseCheckbox.Root
          name={inGroup ? undefined : name}
          value={value}
          checked={checked}
          defaultChecked={defaultChecked}
          onCheckedChange={onCheckedChange}
          indeterminate={indeterminate}
          required={required}
          className={cx(
            "ui:flex ui:size-4 ui:flex-none ui:items-center ui:justify-center ui:rounded-[3px] ui:border ui:border-muted ui:bg-surface ui:text-primary-foreground",
            "ui:data-checked:border-primary ui:data-checked:bg-primary ui:data-indeterminate:border-primary ui:data-indeterminate:bg-primary",
            "ui:data-invalid:border-danger",
            choiceFocusClass,
          )}
        >
          <BaseCheckbox.Indicator keepMounted={false} className="ui:flex ui:data-unchecked:hidden">
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
              <path
                d={indeterminate ? "M3 6h6" : "M2.5 6.3 5 8.8l4.5-5"}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </BaseCheckbox.Indicator>
        </BaseCheckbox.Root>
        {label}
      </BaseField.Label>
      {description && (
        <BaseField.Description className={cx(choiceDescriptionClass, "ui:pl-6")}>{description}</BaseField.Description>
      )}
    </Wrapper>
  );
}

export type CheckboxGroupProps = Pick<
  FieldProps,
  "label" | "description" | "error" | "name" | "disabled" | "className"
> & {
  /** `Checkbox` を value 付きで並べる */
  children: ReactNode;
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
};

export function CheckboxGroup({
  label,
  description,
  error,
  name,
  disabled,
  className,
  children,
  value,
  defaultValue,
  onValueChange,
}: CheckboxGroupProps): JSX.Element {
  return (
    <BaseField.Root
      name={name}
      disabled={disabled}
      invalid={error ? true : undefined}
      className={cx("ui:flex ui:flex-col ui:gap-1 ui:font-sans ui:text-body ui:text-foreground", className)}
    >
      <Fieldset.Root
        render={<BaseCheckboxGroup value={value} defaultValue={defaultValue} onValueChange={onValueChange} />}
        className="ui:flex ui:flex-col ui:gap-2"
      >
        <Fieldset.Legend className="ui:mb-1 ui:text-caption ui:font-semibold ui:data-disabled:opacity-50">
          {label}
        </Fieldset.Legend>
        <InGroup.Provider value={true}>{children}</InGroup.Provider>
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
