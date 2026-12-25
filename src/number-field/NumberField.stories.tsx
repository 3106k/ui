import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { NumberField } from "./NumberField";

const meta: Meta<typeof NumberField> = {
  component: NumberField,
  args: { label: "使用量の上限", unit: "GB", min: 0, max: 100, step: 5, defaultValue: 50 },
};
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { description: "超えるとアラートを送ります。" },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole("textbox", { name: "使用量の上限" });
    await userEvent.click(canvas.getByRole("button", { name: "増やす" }));
    await expect(input).toHaveValue("55");
    await userEvent.click(canvas.getByRole("button", { name: "減らす" }));
    await userEvent.click(canvas.getByRole("button", { name: "減らす" }));
    await expect(input).toHaveValue("45");
    await expect(input).toHaveAccessibleDescription("GB 超えるとアラートを送ります。");
    await expect(input).toHaveAttribute("aria-roledescription", "数値");
  },
};

// min で減らすボタンが無効
export const AtMin: Story = {
  args: { defaultValue: 0 },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "減らす" })).toBeDisabled();
  },
};

// 矢印キーで増減し、max / min で止まる
export const Keyboard: Story = {
  args: { defaultValue: 95 },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole("textbox", { name: "使用量の上限" });
    await userEvent.click(input);
    await userEvent.keyboard("{ArrowUp}{ArrowUp}");
    await expect(input).toHaveValue("100");
    await expect(canvas.getByRole("button", { name: "増やす" })).toBeDisabled();
  },
};

// 入力欄と増減ボタンの高さがそろう (preflight なしでも)
export const SameHeight: Story = {
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "使用量の上限" });
    const inc = canvas.getByRole("button", { name: "増やす" });
    const dec = canvas.getByRole("button", { name: "減らす" });
    await expect(input.getBoundingClientRect().height).toBe(inc.getBoundingClientRect().height);
    await expect(input.getBoundingClientRect().height).toBe(dec.getBoundingClientRect().height);
  },
};

// 桁区切りは format で外せる
export const Format: Story = {
  args: { defaultValue: 1234567, max: undefined, format: { useGrouping: false } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: "使用量の上限" })).toHaveValue("1234567");
  },
};

export const Grouping: Story = {
  args: { defaultValue: 1234567, max: undefined },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: "使用量の上限" })).toHaveValue("1,234,567");
  },
};

export const WithError: Story = {
  args: { error: "上限は 0〜100 GB の範囲で入力してください", defaultValue: 120, max: undefined },
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "使用量の上限" });
    await expect(input).toHaveAttribute("aria-invalid", "true");
  },
};

export const ClassNameOnFrame: Story = {
  args: { className: "outer-frame" },
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "使用量の上限" });
    await expect(input.closest(".outer-frame")).not.toBeNull();
  },
};

export const Disabled: Story = { args: { disabled: true } };

export const Dark: Story = {
  globals: { theme: "dark" },
  args: { description: "超えるとアラートを送ります。" },
};

export const ErrorDark: Story = {
  globals: { theme: "dark" },
  args: { error: "上限は 0〜100 GB の範囲で入力してください" },
};

export const Required: Story = {
  args: { required: true },
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "使用量の上限" });
    await expect(input).toHaveAttribute("aria-required", "true");
    await expect(canvas.getByText("*")).toHaveAttribute("aria-hidden", "true");
  },
};
