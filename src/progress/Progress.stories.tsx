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
    await expect(bar).toHaveAttribute("aria-valuetext", "40%");
    await expect(canvas.getByText("40%")).toBeInTheDocument();
  },
};

// 不定 (aria-valuenow なし)
export const Indeterminate: Story = {
  args: { label: "準備中", value: null },
  play: async ({ canvas }) => {
    const bar = canvas.getByRole("progressbar", { name: "準備中" });
    await expect(bar).not.toHaveAttribute("aria-valuenow");
    await expect(bar).toHaveAttribute("aria-valuetext", "処理中");
  },
};

// 利用側の aria-valuetext は消さない
export const CustomValueText: Story = {
  args: { label: "準備中", value: null, "aria-valuetext": "ファイルを読み込んでいます" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("progressbar", { name: "準備中" })).toHaveAttribute(
      "aria-valuetext",
      "ファイルを読み込んでいます",
    );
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
      <Meter label="非表示" value={10} showValue={false} />
    </div>
  ),
  play: async ({ canvas }) => {
    const storage = canvas.getByRole("meter", { name: "ストレージ" });
    await expect(storage).toHaveAttribute("aria-valuenow", "82");
    await expect(storage).toHaveAttribute("aria-valuetext", "82%");
    await expect(canvas.getByRole("meter", { name: "非表示" })).toHaveAttribute("aria-valuetext", "10%");
    await expect(canvas.queryByText("10%")).not.toBeInTheDocument();
    await expect(canvas.getByText("97%")).toBeInTheDocument();
  },
};

export const MeterDark: Story = { ...MonthlyUsage, globals: { theme: "dark" } };

// valueText: % 以外の文字を右に出し、aria-valuetext にもなる
export const MeterValueText: Story = {
  render: () => (
    <div className="ui:max-w-sm">
      <Meter label="イベント数 (月)" value={12940} min={0} max={50000} valueText="12,940 / 50,000" />
    </div>
  ),
  play: async ({ canvas }) => {
    const meter = canvas.getByRole("meter", { name: "イベント数 (月)" });
    await expect(meter).toHaveAttribute("aria-valuenow", "12940");
    await expect(meter).toHaveAttribute("aria-valuetext", "12,940 / 50,000");
    await expect(canvas.getByText("12,940 / 50,000")).toBeInTheDocument();
    await expect(canvas.queryByText(/%/)).not.toBeInTheDocument();
  },
};

export const MeterValueTextDark: Story = { ...MeterValueText, globals: { theme: "dark" } };

// hideLabel: 見た目からは label を隠し (表のセルなど)、読み上げの名前には残す
export const HiddenLabel: Story = {
  args: { label: "本番サーバー の使用量", value: 40, hideLabel: true },
  play: async ({ canvas }) => {
    const bar = canvas.getByRole("progressbar", { name: "本番サーバー の使用量" });
    await expect(bar).toHaveAttribute("aria-valuenow", "40");
    // 見えないが DOM には残り、1px 四方に畳まれている
    const rect = canvas.getByText("本番サーバー の使用量").getBoundingClientRect();
    await expect(rect.width).toBeLessThanOrEqual(1);
    await expect(rect.height).toBeLessThanOrEqual(1);
    // 値は右端に寄る
    const value = canvas.getByText("40%").getBoundingClientRect();
    const root = bar.getBoundingClientRect();
    await expect(Math.round(value.right)).toBe(Math.round(root.right));
  },
};

// 値も出さないときは行を作らず、トラックの上に余白が残らない
export const HiddenLabelNoValue: Story = {
  args: { label: "本番サーバー の使用量", value: 40, hideLabel: true, showValue: false },
  play: async ({ canvas }) => {
    const bar = canvas.getByRole("progressbar", { name: "本番サーバー の使用量" });
    const track = bar.querySelector("[data-value], div:last-child") as HTMLElement;
    await expect(Math.round(track.getBoundingClientRect().top)).toBe(Math.round(bar.getBoundingClientRect().top));
  },
};

export const HiddenLabelDark: Story = { ...HiddenLabel, globals: { theme: "dark" } };
