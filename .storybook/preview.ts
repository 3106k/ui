import type { Preview } from "@storybook/react-vite";
import "../src/styles.css";

const preview: Preview = {
  // a11y 違反はテスト失敗にする
  parameters: { a11y: { test: "error" } },
  tags: ["autodocs"],
};
export default preview;
