"use client";
import { useRender } from "@base-ui/react/use-render";
import {
  type ComponentProps,
  createContext,
  type JSX,
  type KeyboardEvent,
  type ReactNode,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { IconButton } from "../button/IconButton";
import { cx } from "../cx";
import { useMessages } from "../i18n/UIProvider";
import { Menu } from "../menu/Menu";

// roving tabindex: 今 Tab で入れる項目の id。Tree が持つ
const TreeContext = createContext<{ active: string | null }>({ active: null });

const itemClass =
  "ui:group/item ui:box-border ui:flex ui:h-8 ui:min-w-0 ui:flex-1 ui:cursor-default ui:items-center ui:gap-2 ui:rounded-control ui:border-0 ui:bg-transparent ui:px-2 ui:text-left ui:font-sans ui:text-body ui:text-foreground ui:no-underline ui:focus-visible:outline-2 ui:focus-visible:outline-offset-2 ui:focus-visible:outline-primary";

// 行 (項目 + 右端の操作)。ホバーと選択中の地はここに付ける
const rowClass =
  "ui:group/row ui:flex ui:items-center ui:rounded-control ui:hover:bg-surface-muted ui:has-[[aria-current=page]]:bg-primary-subtle ui:has-[[aria-current=page]]:hover:bg-primary-subtle";

// actions のある項目: メニューがあることと開くキーを支援技術に伝える
const actionKeys = { "aria-haspopup": "menu", "aria-keyshortcuts": "Shift+F10" } as const;

const ITEMS = '[role="treeitem"]';

export type TreeProps = Omit<ComponentProps<"ul">, "role" | "aria-label" | "aria-labelledby"> & {
  /** ツリーの名前 (読み上げ用)。必須 */
  "aria-label": string;
  /** <TreeGroup> / <TreeItem> */
  children: ReactNode;
};

/**
 * フォルダー (<TreeGroup>) の下に項目 (<TreeItem>) が並ぶツリー。WAI-ARIA の tree パターン。
 * Tab で 1 つだけ入り、↑↓ で移動、→ 開く / 子へ、← 閉じる / 親へ、Home / End、Enter / Space で開閉・選択。
 * 閉じたフォルダーの子は描画しない。
 * `actions` のある項目は Shift + F10 (ContextMenu キー) で操作メニューが開く。
 * 選べるフォルダー (`onSelect`) は Enter / Space・クリックで選び、閉じていれば同時に開く。閉じるのは左の矢印のボタンと ←。
 */
export function Tree({ className, onKeyDown, onFocus, children, ...props }: TreeProps): JSX.Element {
  const ref = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState<string | null>(null);

  // Tab で入れる項目が無い (最初・active の項目が閉じて消えた・子が後から出た) ときは先頭を入れる。
  // 子コンポーネントだけが再描画されても Tree の effect は走らないので、DOM の変化も見る
  useEffect(() => {
    const ul = ref.current;
    if (!ul) return;
    const sync = () => {
      const items = ul.querySelectorAll<HTMLElement>(ITEMS);
      if (items.length) setActive((prev) => (prev && document.getElementById(prev) ? prev : items[0].id));
    };
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(ul, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  // 選べるフォルダーは開閉が矢印のボタンに分かれている。無ければ項目自身を押す
  const toggle = (el: HTMLElement) =>
    (el.parentElement?.querySelector<HTMLElement>("[data-tree-toggle]") ?? el).click();

  const move = (e: KeyboardEvent<HTMLUListElement>) => {
    const el = e.target as HTMLElement;
    if (el.getAttribute("role") !== "treeitem") return;
    if (e.key === "ContextMenu" || (e.key === "F10" && e.shiftKey)) {
      const trigger = el.parentElement?.querySelector<HTMLElement>("[data-tree-actions]");
      if (!trigger) return;
      e.preventDefault();
      trigger.click();
      return;
    }
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const items = Array.from(ref.current?.querySelectorAll<HTMLElement>(ITEMS) ?? []);
    const i = items.indexOf(el);
    const expanded = el.getAttribute("aria-expanded");
    let next: HTMLElement | null | undefined;
    switch (e.key) {
      case "ArrowDown":
        next = items[i + 1];
        break;
      case "ArrowUp":
        next = items[i - 1];
        break;
      case "Home":
        next = items[0];
        break;
      case "End":
        next = items[items.length - 1];
        break;
      case "ArrowRight":
        if (expanded === "false") toggle(el);
        else if (expanded === "true")
          next = document.getElementById(el.getAttribute("aria-owns") ?? "")?.querySelector<HTMLElement>(ITEMS);
        break;
      case "ArrowLeft":
        if (expanded === "true") toggle(el);
        else {
          const group = el.closest('[role="group"]');
          next = group && ref.current?.querySelector<HTMLElement>(`[aria-owns="${CSS.escape(group.id)}"]`);
        }
        break;
      case "Enter":
      case " ":
        // リンクの Space は標準では何も起きない。開閉・選択をそろえて click に寄せる
        el.click();
        break;
      default:
        return;
    }
    e.preventDefault();
    next?.focus();
  };

  return (
    <TreeContext.Provider value={{ active }}>
      <ul
        {...props}
        ref={ref}
        // biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: ARIA の tree。ul のまま入れ子を作る
        role="tree"
        onFocus={(e) => {
          onFocus?.(e);
          if ((e.target as HTMLElement).getAttribute("role") === "treeitem") setActive(e.target.id);
        }}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          if (!e.defaultPrevented) move(e);
        }}
        className={cx("ui:m-0 ui:flex ui:list-none ui:flex-col ui:gap-0.5 ui:p-0", className)}
      >
        {children}
      </ul>
    </TreeContext.Provider>
  );
}

function RowActions({
  itemId,
  label,
  actions,
  actionsLabel,
}: {
  itemId: string;
  label: ReactNode;
  actions: ReactNode;
  actionsLabel?: string;
}): JSX.Element {
  const m = useMessages().tree;
  const name =
    actionsLabel ?? (typeof label === "string" ? m.actions.replaceAll("{label}", () => label) : m.actionsUnlabeled);
  return (
    <Menu
      // 閉じたら項目へフォーカスを戻す (キーボードでは項目の上の Shift + F10 で開いている)。
      // 項目の操作がダイアログや入力欄へ移したフォーカスは奪わない: body・トリガー・閉じ際のメニューに残っているときだけ戻す
      onOpenChange={(open) => {
        if (open) return;
        setTimeout(() => {
          const at = document.activeElement;
          // 閉じ切る前のメニューの中も「まだ戻していない」状態に含める
          if (!at || at === document.body || at.hasAttribute("data-tree-actions") || at.closest('[role="menu"]'))
            document.getElementById(itemId)?.focus();
        }, 0);
      }}
      trigger={
        // ARIA の tree の直下にはボタンを置けない。このボタンはマウス用 (aria-hidden・Tab 対象外) で、キーボードは項目の上の Shift + F10 / ContextMenu キー
        <IconButton
          size="sm"
          aria-label={name}
          aria-hidden="true"
          tabIndex={-1}
          data-tree-actions=""
          className="ui:mr-1 ui:opacity-0 ui:group-focus-within/row:opacity-100 ui:group-hover/row:opacity-100 ui:aria-expanded:opacity-100 ui:[@media(hover:none)]:opacity-100"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <circle cx="5" cy="12" r="2" />
            <circle cx="12" cy="12" r="2" />
            <circle cx="19" cy="12" r="2" />
          </svg>
        </IconButton>
      }
    >
      {actions}
    </Menu>
  );
}

export type TreeGroupProps = {
  /** フォルダー名 (項目の名前の一部になる) */
  label: ReactNode;
  /** 右端の件数 */
  count?: ReactNode;
  /** フォルダーのアイコン (16px 程度) */
  icon?: ReactNode;
  /** 選択中。aria-current="page" を付け、TreeItem の選択中と同じ見た目にする */
  current?: boolean;
  /** 渡すとフォルダーを選べる。名前の部分を押す (Enter / Space) と呼び、閉じていれば同時に開く。閉じるのは左の矢印のボタンと ← */
  onSelect?: () => void;
  /** 操作メニュー。<MenuItem> / <MenuSeparator> を渡す。マウスは行の右端のボタン (ホバーで出る)、キーボードは項目の上で Shift + F10 */
  actions?: ReactNode;
  /** 操作メニューを開くボタンの名前 (既定は「{label}の操作」) */
  actionsLabel?: string;
  /** 開いた状態で始める (既定は閉じる) */
  defaultOpen?: boolean;
  /** 制御する場合の開閉 */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** <TreeItem> / 入れ子の <TreeGroup> */
  children: ReactNode;
};

function Chevron({ open }: { open: boolean }): JSX.Element {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cx(
        "ui:flex-none ui:text-muted ui:transition-transform ui:duration-150 ui:motion-reduce:transition-none",
        open && "ui:rotate-90",
      )}
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

export function TreeGroup({
  label,
  count,
  icon,
  current,
  onSelect,
  actions,
  actionsLabel,
  defaultOpen = false,
  open: openProp,
  onOpenChange,
  children,
}: TreeGroupProps): JSX.Element {
  const id = useId();
  const labelId = `${id}-label`;
  const groupId = `${id}-group`;
  const { active } = useContext(TreeContext);
  const [inner, setInner] = useState(defaultOpen);
  const open = openProp ?? inner;
  const toggle = () => {
    if (openProp === undefined) setInner(!open);
    onOpenChange?.(!open);
  };
  return (
    <li role="none">
      <div className={rowClass}>
        {onSelect && (
          <button
            type="button"
            data-tree-toggle=""
            tabIndex={-1}
            aria-hidden="true"
            onClick={toggle}
            onMouseDown={(e) => e.preventDefault()}
            className="ui:flex ui:h-8 ui:w-6 ui:flex-none ui:cursor-default ui:items-center ui:justify-center ui:rounded-control ui:border-0 ui:bg-transparent ui:p-0 ui:pl-1"
          >
            <Chevron open={open} />
          </button>
        )}
        {/* biome-ignore lint/a11y/useKeyWithClickEvents: tree パターンの項目。キー操作 (Enter / Space) は Tree が持つ */}
        <div
          id={id}
          role="treeitem"
          tabIndex={active === id ? 0 : -1}
          aria-expanded={open}
          aria-owns={open ? groupId : undefined}
          aria-labelledby={labelId}
          {...(actions && actionKeys)}
          {...(current && { "aria-current": "page" as const })}
          onClick={
            onSelect
              ? () => {
                  onSelect();
                  if (!open) toggle(); // 閉じていれば開く。矢印のボタンは読み上げから外れるので、支援技術からも子へ届くように
                }
              : toggle
          }
          className={cx(itemClass, "ui:font-semibold ui:aria-[current=page]:text-primary", onSelect && "ui:pl-1")}
        >
          <span id={labelId} className="ui:flex ui:min-w-0 ui:flex-1 ui:items-center ui:gap-2">
            {!onSelect && <Chevron open={open} />}
            {icon && (
              <span
                aria-hidden="true"
                className="ui:flex ui:flex-none ui:text-muted ui:group-aria-[current=page]/item:text-primary"
              >
                {icon}
              </span>
            )}
            <span className="ui:min-w-0 ui:flex-1 ui:truncate">{label}</span>
            {count != null && (
              <span className="ui:flex-none ui:text-caption ui:font-normal ui:text-muted">{count}</span>
            )}
          </span>
        </div>
        {actions && <RowActions itemId={id} label={label} actions={actions} actionsLabel={actionsLabel} />}
      </div>
      {open && (
        // biome-ignore lint/a11y/useSemanticElements: tree の group は fieldset ではない
        <ul
          id={groupId}
          role="group"
          className="ui:m-0 ui:mt-0.5 ui:ml-4 ui:flex ui:list-none ui:flex-col ui:gap-0.5 ui:border-l ui:border-border ui:p-0 ui:pl-1"
        >
          {children}
        </ul>
      )}
    </li>
  );
}

export type TreeItemProps = Omit<ComponentProps<"a">, "role"> & {
  /** 選択中。aria-current="page" を付け、SidebarItem と同じ見た目にする */
  current?: boolean;
  /** 項目の左のアイコン (14px 程度) */
  icon?: ReactNode;
  /** 右端に置く短い文字 (行数・件数など)。項目の名前の一部になるので、操作は置かない (操作は actions) */
  endSlot?: ReactNode;
  /** 操作メニュー。<MenuItem> / <MenuSeparator> を渡す。マウスは行の右端のボタン (ホバーで出る)、キーボードは項目の上で Shift + F10 */
  actions?: ReactNode;
  /** 操作メニューを開くボタンの名前 (既定は「{label}の操作」) */
  actionsLabel?: string;
  /** リンク要素の差し替え。例: `<Link to="/datasets/orders" />`。使うときは href を渡さない */
  render?: useRender.ComponentProps<"a">["render"];
};

/** `href` (または `render`) があればリンク、無ければ onClick のボタン */
export function TreeItem({
  current,
  icon,
  endSlot,
  actions,
  actionsLabel,
  render,
  className,
  children,
  ...props
}: TreeItemProps): JSX.Element {
  const id = useId();
  const { active } = useContext(TreeContext);
  const isLink = props.href != null || render != null;
  const el = useRender({
    defaultTagName: isLink ? "a" : "button",
    render,
    props: {
      ...(!isLink && { type: "button" }),
      ...props,
      ...(actions && actionKeys),
      id,
      role: "treeitem",
      tabIndex: active === id ? 0 : -1,
      ...(current && { "aria-current": "page" }),
      children: (
        <>
          {icon && (
            <span
              aria-hidden="true"
              className="ui:flex ui:flex-none ui:text-muted ui:group-hover/item:text-foreground ui:group-aria-[current=page]/item:text-primary"
            >
              {icon}
            </span>
          )}
          <span className="ui:min-w-0 ui:flex-1 ui:truncate">{children}</span>
          {endSlot != null && (
            <span className="ui:flex-none ui:text-caption ui:font-normal ui:text-muted">{endSlot}</span>
          )}
        </>
      ),
      className: cx(itemClass, "ui:aria-[current=page]:font-semibold ui:aria-[current=page]:text-primary", className),
    },
  });
  return (
    <li role="none">
      <div className={rowClass}>
        {el}
        {actions && <RowActions itemId={id} label={children} actions={actions} actionsLabel={actionsLabel} />}
      </div>
    </li>
  );
}
