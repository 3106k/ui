"use client";
import { createContext, type JSX, type ReactNode, useContext, useMemo } from "react";
import { enMessages as en, jaMessages as ja, type UIMessages, type UIMessagesOverride } from "./messages";

/** 同梱の辞書がある "ja" / "en"。ほかの文字列 (例: "en-US") は言語部分で辞書を選び、無ければ ja。Intl の整形には文字列のまま渡る */
export type UILocale = "ja" | "en" | (string & {});

type UIContextValue = { locale: string | undefined; messages: Required<UIMessages> };

// Provider が無いときは、今までどおり日本語。Intl には locale を渡さない (Base UI の既定のまま)
const UIContext = createContext<UIContextValue>({ locale: undefined, messages: ja });

const dictionaries: Record<string, Required<UIMessages>> = { ja, en };

export type UIProviderProps = {
  /**
   * 同梱辞書 (ja / en) の選択と、Progress / Meter / NumberField の数値整形 (Intl) の locale。
   * 省略すると親の UIProvider を引き継ぐ (親も無ければ ja・Intl はブラウザの既定)。指定すると、その辞書に切り替わる (親の messages は引き継がない)。
   * 不正な locale タグは Intl には渡さない (ブラウザの既定)。
   */
  locale?: UILocale;
  /**
   * 文言の一部の上書き。親の解決済みの文言 (locale を指定したときはその辞書) の上に重なる。部品の props が最優先。
   * undefined / null の値は無視する。毎回新しいオブジェクトを渡すと子が再描画されるので、定数にするか useMemo する。
   */
  messages?: UIMessagesOverride;
  children: ReactNode;
};

function canonical(locale: string): string | undefined {
  try {
    return Intl.getCanonicalLocales(locale)[0];
  } catch {
    return undefined;
  }
}

/** アプリの根 (ToastProvider や AppShell より外) に置く。優先順位: 部品の props > messages > locale の同梱辞書 > ja */
export function UIProvider({ locale, messages, children }: UIProviderProps): JSX.Element {
  const parent = useContext(UIContext);
  const value = useMemo(() => {
    const base =
      locale === undefined ? parent.messages : (dictionaries[locale.toLowerCase().split(/[-_]/)[0] ?? ""] ?? ja);
    const merged = {} as Record<string, Record<string, string>>;
    for (const group of Object.keys(ja) as (keyof UIMessages)[]) {
      const over = Object.fromEntries(Object.entries(messages?.[group] ?? {}).filter(([, v]) => v != null));
      merged[group] = { ...base[group], ...over };
    }
    return {
      locale: locale === undefined ? parent.locale : canonical(locale),
      messages: merged as unknown as Required<UIMessages>,
    };
  }, [locale, messages, parent]);
  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}

/** 部品が使う (index.ts からは出さない) */
export function useMessages(): Required<UIMessages> {
  return useContext(UIContext).messages;
}

/** 部品が使う: Intl 用の locale。Provider が無いときは undefined */
export function useIntlLocale(): string | undefined {
  return useContext(UIContext).locale;
}
