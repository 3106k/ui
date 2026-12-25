"use client";
import { Dialog } from "@base-ui/react/dialog";
import { type JSX, type ReactNode, useCallback, useEffect, useId, useRef, useState } from "react";
import { cx } from "../cx";
import { useMessages } from "../i18n/UIProvider";
import { DrawerCloseContext, ShellMenuContext, SidebarCollapsedContext } from "./context";

export type AppShellProps = {
  /** 左のサイドバー。<Sidebar> を渡す。md 未満ではドロワーになる (開いている間は 2 つ描画される。固定 id と状態を持つ子に注意) */
  sidebar: ReactNode;
  /** 上部のヘッダー。<Header> を渡す。md 未満ではハンバーガーボタンが出る。<Header> 以外を渡すときは <AppShellMenuButton> を置く */
  header: ReactNode;
  /** 本文。<main> の中に置かれ、ここだけスクロールする */
  children: ReactNode;
  /** md 未満でのドロワーの開閉。省略すると AppShell が持つ (非制御) */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** md 以上でサイドバーを畳む (アイコンだけの細い幅)。省略すると AppShell が持つ (非制御・初期は広げた状態)。畳むボタンは <Header collapsible> か <AppShellCollapseButton>。ドロワーには効かない */
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** ドロワー (dialog) の名前 */
  drawerLabel?: string;
};

// md (48rem) 以上は固定のサイドバー、未満は隠して Header のボタンで開くドロワー (Base UI の Dialog: フォーカストラップ・Escape・外側クリックで閉じる)。
// ponytail: 開いている間だけサイドバーが 2 つ描画される (md 以上の列は CSS で隠れるだけ)。サイドバー内の状態を持つ要素は別物になる。
const WIDE = "(min-width: 48rem)";

// サイドバーとヘッダーは固定し、本文だけスクロールさせる。viewport に fixed で貼り付けるので、利用側の body の margin に左右されない。
export function AppShell({
  sidebar,
  header,
  children,
  open: openProp,
  onOpenChange,
  collapsed: collapsedProp,
  onCollapsedChange,
  drawerLabel,
}: AppShellProps): JSX.Element {
  const m = useMessages();
  const [inner, setInner] = useState(false);
  const open = openProp ?? inner;
  const setOpen = useCallback(
    (next: boolean) => {
      if (openProp === undefined) setInner(next);
      onOpenChange?.(next);
    },
    [openProp, onOpenChange],
  );
  const [innerCollapsed, setInnerCollapsed] = useState(false);
  const collapsed = collapsedProp ?? innerCollapsed;
  const setCollapsed = useCallback(
    (next: boolean) => {
      if (collapsedProp === undefined) setInnerCollapsed(next);
      onCollapsedChange?.(next);
    },
    [collapsedProp, onCollapsedChange],
  );
  const drawerId = useId();
  const sidebarId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const close = useCallback(() => setOpen(false), [setOpen]);

  // 広い幅ではドロワーは開けない (ボタンが消え、見えない modal が外側を inert にしてしまう)。
  // 開いたまま広くなったときも、広い幅のまま open=true を渡されたときも閉じる
  useEffect(() => {
    if (!open) return;
    const mq = window.matchMedia(WIDE);
    if (mq.matches) {
      close();
      return;
    }
    const onChange = (e: MediaQueryListEvent) => e.matches && close();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [open, close]);

  return (
    <ShellMenuContext.Provider
      value={{
        open,
        onOpenChange: setOpen,
        drawerId,
        triggerRef,
        collapsed,
        onCollapsedChange: setCollapsed,
        sidebarId,
      }}
    >
      <div
        className={cx(
          "ui:fixed ui:inset-0 ui:grid ui:grid-cols-[minmax(0,1fr)] ui:grid-rows-[auto_minmax(0,1fr)] ui:bg-background ui:font-sans ui:text-body ui:text-foreground",
          // 畳んだ幅は 56px + 右の罫線 1px
          collapsed ? "ui:md:grid-cols-[57px_minmax(0,1fr)]" : "ui:md:grid-cols-[16rem_minmax(0,1fr)]",
        )}
      >
        <div id={sidebarId} className="ui:row-span-2 ui:hidden ui:min-h-0 ui:md:block">
          <SidebarCollapsedContext.Provider value={collapsed}>{sidebar}</SidebarCollapsedContext.Provider>
        </div>
        {header}
        <main
          ref={mainRef}
          // スクロール領域はキーボードで操作できる必要がある (axe: scrollable-region-focusable)。中にフォーカス可能な要素がない場合も効く
          // biome-ignore lint/a11y/noNoninteractiveTabindex: 上記の理由
          tabIndex={0}
          className="ui:min-h-0 ui:overflow-y-auto ui:p-5 ui:focus-visible:outline-2 ui:focus-visible:-outline-offset-2 ui:focus-visible:outline-primary"
        >
          {children}
        </main>
      </div>
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Backdrop className="ui:fixed ui:inset-0 ui:bg-scrim ui:transition-opacity ui:motion-reduce:transition-none ui:data-starting-style:opacity-0 ui:data-ending-style:opacity-0 ui:md:hidden" />
          <Dialog.Popup
            id={drawerId}
            aria-label={drawerLabel ?? m.appShell.drawer}
            // 閉じたあとのフォーカス: 狭い幅ならボタン。広い幅で閉じた (ボタンは display:none) なら本文
            finalFocus={() => (window.matchMedia(WIDE).matches ? mainRef.current : triggerRef.current)}
            className="ui:fixed ui:inset-y-0 ui:left-0 ui:w-[min(16rem,calc(100vw-3rem))] ui:font-sans ui:text-body ui:text-foreground ui:shadow-dialog ui:outline-none ui:transition-transform ui:motion-reduce:transition-none ui:data-starting-style:-translate-x-full ui:data-ending-style:-translate-x-full ui:md:hidden"
          >
            <SidebarCollapsedContext.Provider value={false}>
              <DrawerCloseContext.Provider value={close}>{sidebar}</DrawerCloseContext.Provider>
            </SidebarCollapsedContext.Provider>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </ShellMenuContext.Provider>
  );
}
