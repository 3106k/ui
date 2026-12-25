import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { TextField } from "./TextField";

const meta: Meta<typeof TextField> = {
  component: TextField,
  args: { label: "キーワード", placeholder: "名前または prefix" },
};
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { description: "名前または prefix の一部で絞り込みます。" },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByLabelText("キーワード");
    await userEvent.type(input, "本番");
    await expect(input).toHaveValue("本番");
    await expect(input).toHaveAccessibleDescription("名前または prefix の一部で絞り込みます。");
    await expect(input).not.toHaveAttribute("aria-invalid", "true");
  },
};

export const WithError: Story = {
  args: { label: "名前", defaultValue: "あ".repeat(41), error: "名前は 40 文字以内で入力してください" },
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText("名前");
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await expect(input).toHaveAccessibleDescription("名前は 40 文字以内で入力してください");
  },
};

// className は入力欄ではなく外側の Field (枠) に付く
export const ClassNameOnFrame: Story = {
  args: { className: "outer-frame" },
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText("キーワード");
    await expect(input.closest(".outer-frame")).not.toBeNull();
    await expect(input).not.toHaveClass("outer-frame");
  },
};

export const Disabled: Story = { args: { disabled: true } };

export const ErrorDark: Story = {
  globals: { theme: "dark" },
  args: { label: "名前", description: "40 文字以内", error: "名前は 40 文字以内で入力してください" },
};

// 必須: 見出しに印 (読み上げには出ない)・入力に required / aria-required
export const Required: Story = {
  args: { label: "名前", required: true },
  render: (args) => (
    <div className="ui:flex ui:max-w-sm ui:flex-col ui:gap-3">
      <TextField {...args} />
      <TextField label="メモ" />
    </div>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "名前" });
    await expect(input).toBeRequired();
    await expect(input).toHaveAttribute("aria-required", "true");
    const mark = canvas.getByText("*");
    await expect(mark).toHaveAttribute("aria-hidden", "true");
    await expect(mark.closest("label")).toBe(canvas.getByText("名前").closest("label"));
    const memo = canvas.getByRole("textbox", { name: "メモ" });
    await expect(memo).not.toBeRequired();
    await expect(memo).not.toHaveAttribute("aria-required");
    await expect(canvas.getAllByText("*")).toHaveLength(1);
  },
};

export const RequiredDark: Story = { ...Required, globals: { theme: "dark" } };
