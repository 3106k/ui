"use client";
import type { ComponentProps, JSX, ReactNode } from "react";
import { cx } from "../cx";

// 素の table 要素にスタイルだけ当てる。並べ替え・ページングは持たない。
// 角丸の枠と横スクロールは Table 自身が持つので、利用側は <Table> を置くだけでよい

export function Table({ className, ...props }: ComponentProps<"table">): JSX.Element {
  return (
    <div className="ui:overflow-x-auto ui:rounded-card ui:border ui:border-border ui:bg-surface">
      <table
        {...props}
        className={cx("ui:w-full ui:border-collapse ui:font-sans ui:text-body ui:text-foreground", className)}
      />
    </div>
  );
}

export function TableCaption({ className, ...props }: ComponentProps<"caption">): JSX.Element {
  return <caption {...props} className={cx("ui:px-3 ui:py-2 ui:text-left ui:text-caption ui:text-muted", className)} />;
}

export function TableHeader({ className, ...props }: ComponentProps<"thead">): JSX.Element {
  return <thead {...props} className={cx("ui:bg-surface-muted", className)} />;
}

export function TableBody(props: ComponentProps<"tbody">): JSX.Element {
  return <tbody {...props} />;
}

export function TableRow({ className, ...props }: ComponentProps<"tr">): JSX.Element {
  return <tr {...props} className={cx("ui:border-b ui:border-border ui:last:border-b-0", className)} />;
}

/** 見出しセル (th)。scope は既定で col。行見出しは scope="row" を渡す */
export function TableHead({ className, scope = "col", ...props }: ComponentProps<"th">): JSX.Element {
  return (
    <th
      {...props}
      scope={scope}
      className={cx(
        "ui:px-3 ui:py-[7px] ui:text-left ui:text-caption ui:font-semibold ui:whitespace-nowrap ui:text-muted",
        className,
      )}
    />
  );
}

export function TableCell({ className, ...props }: ComponentProps<"td">): JSX.Element {
  return <td {...props} className={cx("ui:px-3 ui:py-[7px] ui:whitespace-nowrap", className)} />;
}

/** 行が 0 件のときの表示。<TableBody> の中に置く。action にボタンなどを渡す */
export function TableEmpty({
  colSpan,
  title,
  description,
  action,
}: {
  colSpan: number;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
}): JSX.Element {
  return (
    <tr>
      <td colSpan={colSpan} className="ui:px-6 ui:py-7">
        <div className="ui:flex ui:flex-col ui:items-center ui:gap-2 ui:text-center">
          <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true" className="ui:text-muted">
            <circle cx="17" cy="17" r="10" fill="none" stroke="currentColor" strokeWidth="2.5" />
            <path d="M25 25l8 8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
          <p className="ui:m-0 ui:text-title ui:font-semibold">{title}</p>
          {description && <p className="ui:m-0 ui:text-muted">{description}</p>}
          {action && <div className="ui:mt-2">{action}</div>}
        </div>
      </td>
    </tr>
  );
}
