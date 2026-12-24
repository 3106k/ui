"use client";
import { useRender } from "@base-ui/react/use-render";
import type { ComponentProps, JSX } from "react";
import { cx } from "../cx";

export type TextLinkProps = ComponentProps<"a"> & {
  /** リンク要素の差し替え。例: `<Link to="/keys" />` (TanStack Router など)。使うときは href を渡さず、Link の to などを使う */
  render?: useRender.ComponentProps<"a">["render"];
};

/** 本文中のリンク (primary 色・下線)。ボタンの見た目のリンクは ButtonLink */
export function TextLink({ render, className, ...props }: TextLinkProps): JSX.Element {
  return useRender({
    defaultTagName: "a",
    render,
    props: {
      ...props,
      className: cx(
        "ui:cursor-pointer ui:rounded-sm ui:text-primary ui:underline ui:underline-offset-2 ui:hover:no-underline",
        "ui:focus-visible:outline-2 ui:focus-visible:outline-offset-2 ui:focus-visible:outline-primary",
        className,
      ),
    },
  });
}
