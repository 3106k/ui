"use client";
import { type JSX, useContext } from "react";
import { cx } from "../cx";
import { useMessages } from "../i18n/UIProvider";
import { ShellMenuContext } from "./context";

export type AppShellMenuButtonProps = {
  /** ボタンの名前 */
  label?: string;
  /** 外枠 (button) に付く。既定では md 以上で隠れる (ui:md:hidden) */
  className?: string;
};

/**
 * サイドバーを開閉するハンバーガーボタン。<Header> は自動で置くので、通常は使わない。
 * Header を使わず独自のヘッダーを AppShell の header に渡すときは、その左端などに置く。
 * AppShell の外では何も描画しない。
 */
export function AppShellMenuButton({ label, className }: AppShellMenuButtonProps): JSX.Element | null {
  const menu = useContext(ShellMenuContext);
  const m = useMessages();
  if (!menu) return null;
  return (
    <button
      ref={menu.triggerRef}
      type="button"
      aria-label={label ?? m.appShell.openMenu}
      aria-expanded={menu.open}
      aria-controls={menu.drawerId}
      onClick={() => menu.onOpenChange(!menu.open)}
      className={cx(
        "ui:flex ui:h-8 ui:w-8 ui:flex-none ui:items-center ui:justify-center ui:rounded-control ui:border ui:border-solid ui:border-border ui:bg-surface ui:text-foreground ui:hover:bg-surface-muted ui:focus-visible:outline-2 ui:focus-visible:outline-offset-2 ui:focus-visible:outline-primary ui:md:hidden",
        className,
      )}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        width="16"
        height="16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      >
        <path d="M2 4h12M2 8h12M2 12h12" />
      </svg>
    </button>
  );
}
