import type { Preview } from "@storybook/react-vite";
import "../src/fonts.css";
import "../src/styles.css";

const preview: Preview = {
  // a11y 違反はテスト失敗にする
  parameters: { a11y: { test: "error" } },
  tags: ["autodocs"],
  // ツールバーでライト/ダークを切り替える。story 側は globals: { theme: "dark" } で固定できる (ダークの a11y テスト用)
  initialGlobals: { theme: "light" },
  globalTypes: {
    theme: {
      description: "テーマ (html の data-theme)",
      toolbar: {
        title: "テーマ",
        icon: "mirror",
        dynamicTitle: true,
        items: [
          { value: "light", title: "ライト" },
          { value: "dark", title: "ダーク" },
        ],
      },
    },
  },
  decorators: [
    (Story, { globals }) => {
      const root = document.documentElement;
      root.dataset.theme = globals.theme === "dark" ? "dark" : "light";
      // Storybook の背景は変数で追従させる (iframe の body に当てる)
      document.body.style.background = "var(--ui-color-background)";
      return Story();
    },
  ],
};
export default preview;
