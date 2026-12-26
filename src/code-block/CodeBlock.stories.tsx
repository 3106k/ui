import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, waitFor } from "storybook/test";
import { UIProvider } from "../i18n/UIProvider";
import { CodeBlock } from "./CodeBlock";

const TAG = `<script async src="https://cdn.example.com/tag.js"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function tag() { dataLayer.push(arguments); }
  tag("config", "TAG-8F3A21C4");
</script>`;

const meta: Meta<typeof CodeBlock> = {
  component: CodeBlock,
  args: { children: TAG, label: "計測タグ" },
  render: (args) => (
    <div className="ui:max-w-xl">
      <CodeBlock {...args} />
    </div>
  ),
};
export default meta;
type Story = StoryObj<typeof meta>;

function stubClipboard(writeText: (t: string) => Promise<void>) {
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
}

// 複数行を等幅で出し、押すとコード全体をコピーして「コピーしました」を出す
export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    const writeText = fn(async () => {});
    stubClipboard(writeText);
    const code = canvas.getByRole("region", { name: "計測タグ" });
    await expect(getComputedStyle(code.querySelector("pre") as Element).fontFamily).toMatch(/JetBrains Mono|monospace/);
    await expect(code).toHaveTextContent('tag("config", "TAG-8F3A21C4");');
    await expect(canvas.getByRole("status")).toHaveTextContent("");
    await userEvent.click(canvas.getByRole("button", { name: "計測タグをコピー" }));
    await expect(writeText).toHaveBeenCalledWith(TAG);
    await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("コピーしました"));
  },
};

// キーボードだけで、コード (横スクロール) → コピーの順に届き、Enter でコピーできる
export const Keyboard: Story = {
  play: async ({ canvas, userEvent }) => {
    const writeText = fn(async () => {});
    stubClipboard(writeText);
    await userEvent.tab();
    await expect(canvas.getByRole("region", { name: "計測タグ" })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "計測タグをコピー" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(writeText).toHaveBeenCalledWith(TAG);
  },
};

export const Failed: Story = {
  play: async ({ canvas, userEvent }) => {
    stubClipboard(async () => {
      throw new Error("denied");
    });
    await userEvent.click(canvas.getByRole("button", { name: "計測タグをコピー" }));
    await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("コピーできませんでした"));
  },
};

// label なしでも使える (ボタン名は「コピー」、コードの領域は「コード」)
export const Unlabeled: Story = {
  args: { label: undefined, children: "npm install @microgram/ui" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "コピー" })).toBeInTheDocument();
    // 名前が無くてもコードの領域に名前が付く (キーボードで止まる先が無名にならない)
    await expect(canvas.getByRole("region", { name: "コード" })).toBeInTheDocument();
  },
};

export const Wrapped: Story = {
  args: { wrap: true },
  render: (args) => (
    <div className="ui:max-w-xs">
      <CodeBlock {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    const code = canvas.getByRole("region", { name: "計測タグ" });
    await expect(code.scrollWidth).toBeLessThanOrEqual(code.clientWidth);
    // スクロールしないので Tab の止まり先にしない
    await expect(code).not.toHaveAttribute("tabindex");
  },
};

export const English: Story = {
  render: (args) => (
    <UIProvider locale="en">
      <div className="ui:max-w-xl">
        <CodeBlock {...args} label="Tracking tag" />
      </div>
    </UIProvider>
  ),
  play: async ({ canvas, userEvent }) => {
    stubClipboard(async () => {});
    await userEvent.click(canvas.getByRole("button", { name: "Copy Tracking tag" }));
    await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("Copied"));
  },
};

export const Dark: Story = { ...Default, globals: { theme: "dark" } };
