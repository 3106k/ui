import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { DateField } from "./DateField";

const meta: Meta<typeof DateField> = {
  component: DateField,
  args: { label: "集計期間の開始日", min: "2026-01-01", max: "2026-12-31" },
};
export default meta;
type Story = StoryObj<typeof meta>;

export const Start: Story = {
  args: { description: "2026 年内の日付を選べます。" },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByLabelText("集計期間の開始日");
    await expect(input).toHaveAttribute("type", "date");
    await userEvent.type(input, "2026-04-01");
    await expect(input).toHaveValue("2026-04-01");
    await expect(input).toHaveAccessibleDescription("2026 年内の日付を選べます。");
  },
};

export const End: Story = { args: { label: "集計期間の終了日", defaultValue: "2026-06-30" } };

export const WithError: Story = {
  args: {
    label: "集計期間の終了日",
    defaultValue: "2026-03-01",
    error: "終了日は開始日より後にしてください",
  },
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText("集計期間の終了日");
    await expect(input).toHaveAttribute("aria-invalid", "true");
  },
};

export const ClassNameOnFrame: Story = {
  args: { className: "outer-frame" },
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText("集計期間の開始日");
    await expect(input.closest(".outer-frame")).not.toBeNull();
  },
};

export const Disabled: Story = { args: { disabled: true } };

// ダークでは color-scheme: dark によりカレンダーアイコンも明るくなる
export const Dark: Story = {
  globals: { theme: "dark" },
  args: { defaultValue: "2026-04-01", description: "2026 年内の日付を選べます。" },
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText("集計期間の開始日");
    await expect(getComputedStyle(input).colorScheme).toBe("dark");
  },
};

export const ErrorDark: Story = {
  globals: { theme: "dark" },
  args: { error: "開始日は終了日より前にしてください" },
};

export const Required: Story = {
  args: { required: true },
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText(/集計期間の開始日/);
    await expect(input).toBeRequired();
    await expect(input).toHaveAttribute("aria-required", "true");
    await expect(canvas.getByText("*")).toHaveAttribute("aria-hidden", "true");
  },
};
