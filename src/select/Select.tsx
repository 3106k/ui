"use client";
import { CSPProvider } from "@base-ui/react/csp-provider";
import { Select as BaseSelect } from "@base-ui/react/select";
import type { JSX } from "react";
import { cx } from "../cx";
import { controlClass, controlSmClass, Field, type FieldProps } from "../field/Field";

export type SelectOption = { value: string; label: string };

export type SelectProps = Pick<
  FieldProps,
  "label" | "description" | "error" | "name" | "disabled" | "required" | "hideLabel" | "className"
> & {
  /** 高さ。sm は 24px (表の中で役割を選ぶ用)。既定 md は 32px */
  size?: "sm" | "md";
  options: readonly SelectOption[];
  placeholder?: string;
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
};

export function Select({
  label,
  description,
  error,
  name,
  disabled,
  required,
  hideLabel,
  size = "md",
  className,
  options,
  placeholder,
  value,
  defaultValue,
  onValueChange,
}: SelectProps): JSX.Element {
  return (
    <Field
      label={label}
      description={description}
      error={error}
      name={name}
      disabled={disabled}
      required={required}
      hideLabel={hideLabel}
      className={className}
    >
      {/* SelectPopup が差し込む <style> は style-src を絞った CSP で拒否されるので止める (alignItemWithTrigger もスクロール矢印も使わないので、その CSS は不要) */}
      <CSPProvider disableStyleElements>
        <BaseSelect.Root
          items={options}
          required={required}
          value={value}
          defaultValue={defaultValue}
          onValueChange={onValueChange}
        >
          <BaseSelect.Trigger
            aria-required={required || undefined}
            className={cx(
              size === "sm" ? controlSmClass : controlClass,
              "ui:flex ui:items-center ui:justify-between ui:gap-2 ui:text-left",
            )}
          >
            <BaseSelect.Value placeholder={placeholder} className="ui:truncate ui:data-placeholder:text-muted" />
            <BaseSelect.Icon className="ui:flex-none ui:text-muted">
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
            </BaseSelect.Icon>
          </BaseSelect.Trigger>
          <BaseSelect.Portal>
            <BaseSelect.Positioner sideOffset={4} alignItemWithTrigger={false} className="ui:z-50">
              <BaseSelect.Popup className="ui:box-border ui:min-w-(--anchor-width) ui:rounded-control ui:border ui:border-border ui:bg-surface ui:p-1 ui:font-sans ui:text-body ui:text-foreground ui:shadow-dialog ui:outline-none">
                <BaseSelect.List>
                  {options.map((o) => (
                    <BaseSelect.Item
                      key={o.value}
                      value={o.value}
                      className="ui:flex ui:h-8 ui:cursor-default ui:items-center ui:gap-2 ui:rounded-control ui:px-2 ui:data-highlighted:bg-primary-subtle ui:data-highlighted:outline-none"
                    >
                      <BaseSelect.ItemIndicator className="ui:w-3 ui:flex-none ui:text-primary">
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
                      </BaseSelect.ItemIndicator>
                      <BaseSelect.ItemText>{o.label}</BaseSelect.ItemText>
                    </BaseSelect.Item>
                  ))}
                </BaseSelect.List>
              </BaseSelect.Popup>
            </BaseSelect.Positioner>
          </BaseSelect.Portal>
        </BaseSelect.Root>
      </CSPProvider>
    </Field>
  );
}
