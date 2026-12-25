"use client";
import { Input } from "@base-ui/react/input";
import { type JSX, useEffect, useRef, useState } from "react";
import { Button } from "../button/Button";
import { cx } from "../cx";
import { controlMonoClass, Field, type FieldProps } from "../field/Field";
import { useMessages } from "../i18n/UIProvider";

export type CopyFieldProps = Pick<FieldProps, "label" | "description" | "name" | "className"> & {
  /** 表示してコピーする値 (読み取り専用) */
  value: string;
  /** ボタンの名前 (aria-label)。省略すると messages (見出しが文字列なら「{label}をコピー」) */
  copyLabel?: string;
};

/** 読み取り専用の値とコピーのボタン (招待リンク・キー・タグ)。コピーできたかは role="status" で知らせる */
export function CopyField({ label, description, name, className, value, copyLabel }: CopyFieldProps): JSX.Element {
  const m = useMessages().copyField;
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      clearTimeout(timer.current);
    };
  }, []);

  async function copy() {
    let next: "copied" | "failed" = "copied";
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      next = "failed";
    }
    if (!mounted.current) return;
    setState(next);
    // await をまたぐので、登録の直前にも消す (続けて押しても最後の押下から 3 秒残す)
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 3000);
  }

  return (
    <Field label={label} description={description} name={name} className={className}>
      <div className="ui:flex ui:items-center ui:gap-2">
        <Input
          readOnly
          value={value}
          onFocus={(e) => e.currentTarget.select()}
          onClick={(e) => e.currentTarget.select()}
          className={`${controlMonoClass} ui:min-w-0 ui:flex-1`}
        />
        <Button
          variant="secondary"
          className="ui:flex-none"
          aria-label={
            copyLabel ?? (typeof label === "string" ? m.copyLabeled.replaceAll("{label}", () => label) : m.copy)
          }
          onClick={copy}
        >
          {m.copy}
        </Button>
      </div>
      <span
        role="status"
        className={cx(
          "ui:text-caption",
          state === "idle" && "ui:sr-only",
          state === "failed" ? "ui:text-danger" : "ui:text-success",
        )}
      >
        {state === "copied" ? m.copied : state === "failed" ? m.failed : ""}
      </span>
    </Field>
  );
}
