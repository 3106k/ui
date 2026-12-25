import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, waitFor } from "storybook/test";
import { UIProvider } from "../i18n/UIProvider";
import { CopyField } from "./CopyField";

const URL_VALUE = "https://app.example.com/invite/8f3a21c4";

const meta: Meta<typeof CopyField> = {
  component: CopyField,
  args: { label: "招待リンク", value: URL_VALUE },
  render: (args) => (
    <div className="ui:max-w-md">
      <CopyField {...args} />
    </div>
  ),
};
export default meta;
type Story = StoryObj<typeof meta>;

function stubClipboard(writeText: (t: string) => Promise<void>) {
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
}

// 読み取り専用の値。押すとコピーして「コピーしました」を出す
export const Default: Story = {
  args: { description: "このリンクから登録できます。" },
  play: async ({ canvas, userEvent }) => {
    const writeText = fn(async () => {});
    stubClipboard(writeText);
    const input = canvas.getByRole("textbox", { name: "招待リンク" });
    await expect(input).toHaveAttribute("readonly");
    await expect(input).toHaveValue(URL_VALUE);
    await expect(input).toHaveAccessibleDescription("このリンクから登録できます。");
    await expect(canvas.getByRole("status")).toHaveTextContent("");
    await userEvent.click(canvas.getByRole("button", { name: "招待リンクをコピー" }));
    await expect(writeText).toHaveBeenCalledWith(URL_VALUE);
    await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("コピーしました"));
  },
};

// コピーに失敗したときは、成功とは言わない
export const Failed: Story = {
  play: async ({ canvas, userEvent }) => {
    stubClipboard(async () => {
      throw new Error("denied");
    });
    await userEvent.click(canvas.getByRole("button", { name: "招待リンクをコピー" }));
    await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("コピーできませんでした"));
    await expect(canvas.queryByText("コピーしました")).not.toBeInTheDocument();
  },
};

// 等幅 (キー・タグ向け)、値を選択しやすい
export const Focus: Story = {
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole("textbox", { name: "招待リンク" }) as HTMLInputElement;
    await expect(getComputedStyle(input).fontFamily).toMatch(/JetBrains Mono|monospace/);
    await userEvent.click(input);
    await expect(input.selectionStart).toBe(0);
    await expect(input.selectionEnd).toBe(URL_VALUE.length);
  },
};

export const English: Story = {
  render: (args) => (
    <UIProvider locale="en">
      <div className="ui:max-w-md">
        <CopyField {...args} label="Invite link" />
      </div>
    </UIProvider>
  ),
  play: async ({ canvas, userEvent }) => {
    stubClipboard(async () => {});
    await userEvent.click(canvas.getByRole("button", { name: "Copy Invite link" }));
    await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("Copied"));
  },
};

export const CopiedDark: Story = { ...Default, globals: { theme: "dark" } };
