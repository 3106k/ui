"use client";
import { Avatar as BaseAvatar } from "@base-ui/react/avatar";
import type { ComponentProps, JSX } from "react";
import { cx } from "../cx";

const sizes = {
  sm: "ui:size-6 ui:text-[10px]",
  md: "ui:size-8 ui:text-caption",
  lg: "ui:size-10 ui:text-body",
} as const;

export type AvatarProps = Omit<ComponentProps<typeof BaseAvatar.Root>, "children"> & {
  /** 名前。画像の alt と、読み上げ用の名前 (role="img" の aria-label) になる。画像が無い・読めないときは頭文字を出す */
  name: string;
  /** 画像の URL。省略・読み込み失敗なら頭文字 */
  src?: string;
  size?: keyof typeof sizes;
};

// 先頭 2 文字までの頭文字 (空白で分けた語の先頭。1 語なら先頭 2 文字)
function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const chars = words.length > 1 ? words.slice(0, 2).map((w) => [...w][0]) : [...(words[0] ?? "")].slice(0, 2);
  return chars.join("").toUpperCase();
}

/**
 * ユーザーの顔。名前は外枠の `aria-label` で読まれる。名前のテキストを横に並べるときは、二重読みを避けるため
 * `aria-hidden` を渡して Avatar を読み上げ対象から外してよい (`<Avatar name="…" aria-hidden />`)。
 */
export function Avatar({ name, src, size = "md", className, ...props }: AvatarProps): JSX.Element {
  return (
    <BaseAvatar.Root
      role="img"
      aria-label={name}
      {...props}
      className={cx(
        "ui:inline-flex ui:flex-none ui:items-center ui:justify-center ui:overflow-hidden ui:rounded-full ui:bg-primary-subtle ui:align-middle ui:font-sans ui:font-semibold ui:text-primary ui:select-none",
        sizes[size],
        typeof className === "string" && className,
      )}
    >
      {src != null && <BaseAvatar.Image src={src} alt="" className="ui:size-full ui:object-cover" />}
      <BaseAvatar.Fallback aria-hidden="true">{initials(name)}</BaseAvatar.Fallback>
    </BaseAvatar.Root>
  );
}
