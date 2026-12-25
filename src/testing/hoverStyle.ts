// userEvent.hover は合成イベントで、CSS の :hover は成立しない。
// :hover を外した選択子が要素に当たる規則を、全スタイルシートから集めて、最後 (= 勝つ側) の値を返す。テスト用。
// ネストした規則 (`.a { &:hover { … } }`) は & を親の選択子に置き換えて見る
// クラス名の中の `\:hover\:` (hover: variant のクラス) は疑似クラスではないので、直前がバックスラッシュのものは除く
const HOVER = /(?<!\\):hover/g;

export function hoverStyle(el: Element, prop: string): string {
  let found = "";
  const walk = (rules: CSSRuleList, parent: string) => {
    for (const rule of Array.from(rules)) {
      let selector = parent;
      if (rule instanceof CSSStyleRule) {
        selector = parent ? rule.selectorText.replaceAll("&", parent) : rule.selectorText;
        if (selector.search(HOVER) >= 0) {
          try {
            if (el.matches(selector.replace(HOVER, ""))) found = rule.style.getPropertyValue(prop) || found;
          } catch {
            // 擬似要素など、matches で扱えない選択子は飛ばす
          }
        }
      }
      if ("cssRules" in rule) walk((rule as CSSGroupingRule).cssRules, selector);
    }
  };
  for (const sheet of Array.from(document.styleSheets)) {
    try {
      walk(sheet.cssRules, "");
    } catch {
      // 別オリジンのシートは読めない
    }
  }
  return found;
}
