import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Meter, Progress } from "./Progress";

const meta: Meta<typeof Progress> = {
  component: Progress,
  render: (args) => (
    <div className="ui:max-w-sm">
      <Progress {...args} />
    </div>
  ),
};
export default meta;
type Story = StoryObj<typeof meta>;

// エクスポートの進捗
export const Export: Story = {
  args: { label: "エクスポート中", value: 40 },
  play: async ({ canvas }) => {
    const bar = canvas.getByRole("progressbar", { name: "エクスポート中" });
    await expect(bar).toHaveAttribute("aria-valuenow", "40");
    await expect(canvas.getByText("40%")).toBeInTheDocument();
  },
};

// 不定 (aria-valuenow なし)
export const Indeterminate: Story = {
  args: { label: "準備中", value: null },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("progressbar", { name: "準備中" })).not.toHaveAttribute("aria-valuenow");
  },
};

export const Dark: Story = { ...Export, globals: { theme: "dark" } };

// 月の使用量
export const MonthlyUsage: Story = {
  render: () => (
    <div className="ui:flex ui:max-w-sm ui:flex-col ui:gap-4">
      <Meter label="API リクエスト (月)" value={42} tone="success" />
      <Meter label="ストレージ" value={82} tone="warning" />
      <Meter label="シート数" value={97} tone="danger" />
      <Meter label="帯域" value={30} />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("meter", { name: "ストレージ" })).toHaveAttribute("aria-valuenow", "82");
    await expect(canvas.getByText("97%")).toBeInTheDocument();
  },
};

export const MeterDark: Story = { ...MonthlyUsage, globals: { theme: "dark" } };
