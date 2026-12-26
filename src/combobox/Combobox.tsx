"use client";
import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { type JSX, useMemo } from "react";
import { controlClass, Field, type FieldProps } from "../field/Field";
import { useMessages } from "../i18n/UIProvider";

export type ComboboxOption = { value: string; label: string };

export type ComboboxProps = Pick<FieldProps, "label" | "description" | "error" | "name" | "disabled" | "className"> & {
  options: readonly ComboboxOption[];
  placeholder?: string;
  /** 候補が 0 件のときの表示 */
  emptyText?: string;
  /** 開くボタンの aria-label。既定は「<label>の候補を開く」(label が文字列のとき) */
  triggerLabel?: string;
  required?: boolean;
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
};

export function Combobox({
  label,
  description,
  error,
  name,
  disabled,
  className,
  options,
  placeholder,
  emptyText,
  triggerLabel,
  required,
  value,
  defaultValue,
  onValueChange,
}: ComboboxProps): JSX.Element {
  const m = useMessages().combobox;
  // Base UI のコレクション。options を毎回作り直されても、選択は value (文字列) で追う
  const items = useMemo(
    () => BaseCombobox.createItems(options, { getValue: (o) => o.value, getLabel: (o) => o.label }),
    [options],
  );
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
      <BaseCombobox.Root
        items={items}
        required={required}
        autoHighlight
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange && ((v) => onValueChange(v as string | null))}
      >
        <div className="ui:relative">
          <BaseCombobox.Input
            placeholder={placeholder}
            aria-required={required || undefined}
            className={`${controlClass} ui:pr-8`}
          />
          <BaseCombobox.Trigger
            aria-label={
              triggerLabel ??
              (typeof label === "string" ? m.trigger.replaceAll("{label}", () => label) : m.triggerUnlabeled)
            }
            aria-labelledby={undefined}
            className="ui:absolute ui:inset-y-0 ui:right-0 ui:flex ui:w-8 ui:items-center ui:justify-center ui:rounded-control ui:border-0 ui:bg-transparent ui:text-muted ui:focus-visible:outline-2 ui:focus-visible:outline-primary"
          >
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
              <path
                d="M2.5 4.5 6 8l3.5-3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </BaseCombobox.Trigger>
        </div>
        <BaseCombobox.Portal>
          <BaseCombobox.Positioner sideOffset={8} className="ui:z-50">
            <BaseCombobox.Popup className="ui:box-border ui:max-h-72 ui:min-w-(--anchor-width) ui:overflow-y-auto ui:rounded-control ui:border ui:border-border ui:bg-surface ui:p-1 ui:font-sans ui:text-body ui:text-foreground ui:shadow-dialog ui:outline-none ui:transition-opacity ui:data-starting-style:opacity-0 ui:data-ending-style:opacity-0">
              <BaseCombobox.Empty className="ui:px-2 ui:py-1.5 ui:text-muted ui:empty:p-0">
                {emptyText ?? m.empty}
              </BaseCombobox.Empty>
              <BaseCombobox.List>
                {(o: ComboboxOption) => (
                  <BaseCombobox.Item
                    key={o.value}
                    value={o.value}
                    className="ui:flex ui:h-8 ui:cursor-default ui:items-center ui:gap-2 ui:rounded-control ui:px-2 ui:data-highlighted:bg-primary-subtle ui:data-highlighted:outline-none"
                  >
                    <BaseCombobox.ItemIndicator className="ui:w-3 ui:flex-none ui:text-primary">
                      <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                        <path
                          d="M2.5 6.3 5 8.8l4.5-5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </BaseCombobox.ItemIndicator>
                    {o.label}
                  </BaseCombobox.Item>
                )}
              </BaseCombobox.List>
            </BaseCombobox.Popup>
          </BaseCombobox.Positioner>
        </BaseCombobox.Portal>
      </BaseCombobox.Root>
    </Field>
  );
}
