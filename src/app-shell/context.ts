"use client";
import { createContext, type RefObject } from "react";

/** AppShell が持つサイドバー (ドロワー) の開閉。Header のハンバーガーボタンが読む */
export type ShellMenu = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** ドロワーの id (ボタンの aria-controls) */
  drawerId: string;
  /** ボタン自身。閉じたときのフォーカス戻り先 */
  triggerRef: RefObject<HTMLButtonElement | null>;
  /** md 以上でサイドバーをアイコンだけの細い幅に畳んでいるか */
  collapsed: boolean;
  onCollapsedChange: (collapsed: boolean) => void;
  /** 固定のサイドバー列の id (畳むボタンの aria-controls) */
  sidebarId: string;
};

export const ShellMenuContext: React.Context<ShellMenu | null> = createContext<ShellMenu | null>(null);

/** サイドバーを畳んで描くか。AppShell の固定の列には collapsed を、ドロワーには false を渡す。AppShell の外では false */
export const SidebarCollapsedContext: React.Context<boolean> = createContext(false);

/** ドロワーの中のサイドバーにだけ提供する「閉じる」。SidebarItem の選択で呼ぶ */
export const DrawerCloseContext: React.Context<(() => void) | null> = createContext<(() => void) | null>(null);
