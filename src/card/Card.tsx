"use client";
import { useRender } from "@base-ui/react/use-render";
import type { ComponentProps, JSX } from "react";
import { cx } from "../cx";

// 面と枠だけ。余白は区画 (Header / Body / Footer) ごとに持つので、区画を使わず自分で並べてもよい

export type CardProps = ComponentProps<"div">;

export function Card({ className, ...props }: CardProps): JSX.Element {
  return (
    <div
      {...props}
      className={cx("ui:rounded-card ui:border ui:border-border ui:bg-surface ui:text-foreground", className)}
    />
  );
}

export type CardHeaderProps = ComponentProps<"div">;

/** 見出し (CardTitle) と補足・操作を横に並べる */
export function CardHeader({ className, ...props }: CardHeaderProps): JSX.Element {
  return (
    <div
      {...props}
      className={cx("ui:flex ui:items-start ui:justify-between ui:gap-3 ui:px-4 ui:pt-3 ui:pb-1", className)}
    />
  );
}

export type CardTitleProps = ComponentProps<"h3"> & {
  /** 見出しレベルの差し替え。例: `<h2 />`。既定は h3 */
  render?: useRender.ComponentProps<"h3">["render"];
};

export function CardTitle({ render, className, ...props }: CardTitleProps): JSX.Element {
  return useRender({
    defaultTagName: "h3",
    render,
    props: { ...props, className: cx("ui:m-0 ui:text-title ui:font-semibold", className) },
  });
}

export type CardBodyProps = ComponentProps<"div">;

export function CardBody({ className, ...props }: CardBodyProps): JSX.Element {
  return <div {...props} className={cx("ui:px-4 ui:py-3", className)} />;
}

export type CardFooterProps = ComponentProps<"div">;

export function CardFooter({ className, ...props }: CardFooterProps): JSX.Element {
  return (
    <div
      {...props}
      className={cx(
        "ui:flex ui:flex-wrap ui:items-center ui:justify-end ui:gap-2 ui:border-t ui:border-border ui:px-4 ui:py-2.5",
        className,
      )}
    />
  );
}
