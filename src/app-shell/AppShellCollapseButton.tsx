"use client";
import { type JSX, useContext } from "react";
import { IconButton } from "../button/IconButton";
import { cx } from "../cx";
import { useMessages } from "../i18n/UIProvider";
import { ShellMenuContext } from "./context";

export type AppShellCollapseButtonProps = {
  /** ボタンの名前 */
  label?: string;
  /** 外枠 (button) に付く。既定では md 未満で隠れる (ui:max-md:hidden) */
  className?: string;
};

/**
 * 広い幅 (md 以上) でサイドバーを畳む・広げるボタン。<Header collapsible> が置くので、通常は使わない。
 * 狭い幅のドロワーは <AppShellMenuButton> (ハンバーガー) が開く。2 つは幅で出し分ける。
 * AppShell の外では何も描画しない。
 */
export function AppShellCollapseButton({ label, className }: AppShellCollapseButtonProps): JSX.Element | null {
  const shell = useContext(ShellMenuContext);
  const m = useMessages();
  if (!shell) return null;
  return (
    <IconButton
      aria-label={label ?? m.appShell.toggleSidebar}
      aria-expanded={!shell.collapsed}
      aria-controls={shell.sidebarId}
      onClick={() => shell.onCollapsedChange(!shell.collapsed)}
      className={cx("ui:max-md:hidden", className)}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        width="16"
        height="16"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <path d="M9 3v18" />
        <path d={shell.collapsed ? "m14 9 3 3-3 3" : "m16 15-3-3 3-3"} />
      </svg>
    </IconButton>
  );
}
