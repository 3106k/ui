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
};

export const ShellMenuContext: React.Context<ShellMenu | null> = createContext<ShellMenu | null>(null);

/** ドロワーの中のサイドバーにだけ提供する「閉じる」。SidebarItem の選択で呼ぶ */
export const DrawerCloseContext: React.Context<(() => void) | null> = createContext<(() => void) | null>(null);
