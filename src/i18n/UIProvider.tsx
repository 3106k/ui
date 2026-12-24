"use client";
import { createContext, type JSX, type ReactNode, useContext, useMemo } from "react";
import { en, ja, type UIMessages, type UIMessagesOverride } from "./messages";

/** 同梱の辞書がある "ja" / "en"。ほかの文字列 (例: "en-US") は言語部分で辞書を選び、無ければ ja。Intl の整形には文字列のまま渡る */
export type UILocale = "ja" | "en" | (string & {});

type UIContextValue = { locale: string | undefined; messages: UIMessages };

// Provider が無いときは、今までどおり日本語。Intl には locale を渡さない (Base UI の既定のまま)
const UIContext = createContext<UIContextValue>({ locale: undefined, messages: ja });

const dictionaries: Record<string, UIMessages> = { ja, en };

export type UIProviderProps = {
  /** 同梱辞書 (ja / en) の選択と、Progress / Meter / NumberField の数値整形 (Intl) の locale。既定 "ja" */
  locale?: UILocale;
  /** 文言の一部の上書き。locale の同梱辞書の上に重なる。部品の props が最優先 */
  messages?: UIMessagesOverride;
  children: ReactNode;
};

/** アプリの根に置く。優先順位: 部品の props > messages > locale の同梱辞書 > ja */
export function UIProvider({ locale = "ja", messages, children }: UIProviderProps): JSX.Element {
  const value = useMemo(() => {
    const base = dictionaries[locale.split("-")[0] ?? ""] ?? ja;
    const merged = {} as Record<string, Record<string, string>>;
    for (const group of Object.keys(ja) as (keyof UIMessages)[]) {
      merged[group] = { ...ja[group], ...base[group], ...messages?.[group] };
    }
    return { locale, messages: merged as unknown as UIMessages };
  }, [locale, messages]);
  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}

/** 部品が使う (index.ts からは出さない) */
export function useMessages(): UIMessages {
  return useContext(UIContext).messages;
}

/** 部品が使う: Intl 用の locale。Provider が無いときは undefined */
export function useIntlLocale(): string | undefined {
  return useContext(UIContext).locale;
}
