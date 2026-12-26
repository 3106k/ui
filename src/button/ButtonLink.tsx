"use client";
import { useRender } from "@base-ui/react/use-render";
import type { ComponentProps, JSX } from "react";
import { cx } from "../cx";
import { type ButtonSize, type ButtonVariant, buttonClass } from "./Button";

export type ButtonLinkProps = ComponentProps<"a"> & {
  /** 見た目の種類 (Button と同じ。既定 primary) */
  variant?: ButtonVariant;
  /** md は高さ 32px (既定)、sm は 24px (Button と同じ) */
  size?: ButtonSize;
  /** リンク要素の差し替え。例: `<Link to="/keys" />` (TanStack Router など)。使うときは href を渡さず、Link の to などを使う */
  render?: useRender.ComponentProps<"a">["render"];
};

/**
 * ボタンの見た目のリンク。role は link のまま (Button に render={<a/>} を渡すと role=button になるので、こちらを使う)。
 * 無効にはできない: 無効にしたいときは Button を使う。Button の data-disabled 用の見た目 (薄く・cursor) は ButtonLink では効かない
 */
export function ButtonLink({
  variant = "primary",
  size = "md",
  render,
  className,
  ...props
}: ButtonLinkProps): JSX.Element {
  return useRender({
    defaultTagName: "a",
    render,
    props: { ...props, className: cx(buttonClass(variant, false, size), "ui:no-underline", className) },
  });
}
