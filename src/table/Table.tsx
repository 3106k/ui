"use client";
import {
  type ComponentProps,
  createContext,
  type JSX,
  type ReactNode,
  useContext,
  useEffect,
  useId,
  useState,
} from "react";
import { cx } from "../cx";

// 素の table 要素にスタイルだけ当てる。並べ替え・ページングは持たない。
// 角丸の枠と横スクロールは Table 自身が持つので、利用側は <Table> を置くだけでよい

const CaptionContext = createContext<{ id: string; setHasCaption: (v: boolean) => void } | null>(null);

export type TableProps = ComponentProps<"table">;

/**
 * 横スクロールの外枠 (region) を持つ。名前は <TableCaption> があればそれ、なければ aria-label (外枠に付く)。
 * どちらも無いときは region にせず、キーボードで横スクロールできるよう tabIndex だけ付ける
 */
export function Table({ className, "aria-label": ariaLabel, ...props }: TableProps): JSX.Element {
  const id = useId();
  const [hasCaption, setHasCaption] = useState(false);
  // 名前があるときだけ region にする (名前の無い region は無意味)
  const nameProps = ariaLabel
    ? { role: "region", "aria-label": ariaLabel }
    : hasCaption
      ? { role: "region", "aria-labelledby": id }
      : {};
  return (
    <CaptionContext.Provider value={{ id, setHasCaption }}>
      <div
        // biome-ignore lint/a11y/noNoninteractiveTabindex: 横スクロールできる領域はキーボードで届く必要がある (WCAG 2.1.1)。名前があれば region にする
        tabIndex={0}
        {...nameProps}
        className="ui:overflow-x-auto ui:rounded-card ui:border ui:border-border ui:bg-surface ui:focus-visible:outline-2 ui:focus-visible:outline-primary"
      >
        <table
          {...props}
          className={cx("ui:w-full ui:border-collapse ui:font-sans ui:text-body ui:text-foreground", className)}
        />
      </div>
    </CaptionContext.Provider>
  );
}

export type TableCaptionProps = ComponentProps<"caption">;

export function TableCaption({ className, ...props }: TableCaptionProps): JSX.Element {
  const ctx = useContext(CaptionContext);
  const setHasCaption = ctx?.setHasCaption;
  useEffect(() => {
    setHasCaption?.(true);
    return () => setHasCaption?.(false);
  }, [setHasCaption]);
  return (
    <caption
      id={ctx?.id}
      {...props}
      className={cx("ui:px-3 ui:py-2 ui:text-left ui:text-caption ui:text-muted", className)}
    />
  );
}

export type TableHeaderProps = ComponentProps<"thead">;
export function TableHeader({ className, ...props }: TableHeaderProps): JSX.Element {
  return <thead {...props} className={cx("ui:bg-surface-muted", className)} />;
}

export type TableBodyProps = ComponentProps<"tbody">;
// 最後の行だけ下線を消す (見出し行の下線は残す)
export function TableBody({ className, ...props }: TableBodyProps): JSX.Element {
  return <tbody {...props} className={cx("ui:[&>tr:last-child]:border-b-0", className)} />;
}

export type TableRowProps = ComponentProps<"tr">;
export function TableRow({ className, ...props }: TableRowProps): JSX.Element {
  // ホバーの地の色は surface-muted。見出し行 (thead も surface-muted) は見た目が変わらない
  // group/row: 右端に固定したセル (sticky="end") が行のホバーの地を追う
  return (
    <tr {...props} className={cx("ui:group/row ui:border-b ui:border-border ui:hover:bg-surface-muted", className)} />
  );
}

// 横スクロールしても右端に残す。重なった中身が透けないよう不透明な地を持つ (見出し行は surface-muted、本文の行は surface でホバーは行と同じ surface-muted)。
// 左の縁は border 色の 1px の影 (border-collapse では sticky セルの枠がスクロールに付いてこないため)
const stickyEnd = "ui:sticky ui:right-0 ui:shadow-[-1px_0_0_var(--ui-color-border)]";

export type TableStickyProps = {
  /** "end" で、横スクロールしても右端に残す (最後の列の操作メニューなど)。最後の列の見出しと各行のセルの両方に付ける */
  sticky?: "end";
};

/** 見出しセル (th)。scope は既定で col。行見出しは scope="row" を渡す */
export type TableHeadProps = ComponentProps<"th"> & TableStickyProps;
export function TableHead({ className, scope = "col", sticky, ...props }: TableHeadProps): JSX.Element {
  return (
    <th
      {...props}
      scope={scope}
      className={cx(
        "ui:px-3 ui:py-[7px] ui:text-left ui:text-caption ui:font-semibold ui:whitespace-nowrap ui:text-muted",
        sticky === "end" && cx(stickyEnd, "ui:bg-surface-muted"),
        className,
      )}
    />
  );
}

export type TableCellProps = ComponentProps<"td"> & TableStickyProps;
export function TableCell({ className, sticky, ...props }: TableCellProps): JSX.Element {
  return (
    <td
      {...props}
      className={cx(
        "ui:px-3 ui:py-[7px] ui:whitespace-nowrap",
        sticky === "end" && cx(stickyEnd, "ui:bg-surface ui:group-hover/row:bg-surface-muted"),
        className,
      )}
    />
  );
}

/** 行が 0 件のときの表示。<TableBody> の中に置く。action にボタンなどを渡す */
export type TableEmptyProps = {
  colSpan: number;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
};

export function TableEmpty({ colSpan, title, description, action, className }: TableEmptyProps): JSX.Element {
  return (
    <tr className={className}>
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
