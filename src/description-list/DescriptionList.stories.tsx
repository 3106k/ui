import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { DescriptionList } from "./DescriptionList";

const items = [
  { term: "実行 ID", description: "8f3a21c4" },
  { term: "バージョン", description: "v7" },
  { term: "開始", description: "12/25 09:00:02" },
  { term: "終了", description: "12/25 09:02:16" },
];

const meta: Meta<typeof DescriptionList> = { component: DescriptionList, args: { items } };
export default meta;
type Story = StoryObj<typeof meta>;

// dl / dt / dd の対応が保たれる
export const Default: Story = {
  render: (args) => (
    <div className="ui:w-full">
      <DescriptionList {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    const dl = canvas.getByText("実行 ID").closest("dl") as HTMLElement;
    await expect(dl.querySelectorAll("dt")).toHaveLength(4);
    await expect(dl.querySelectorAll("dd")).toHaveLength(4);
    await expect(canvas.getByText("実行 ID").tagName).toBe("DT");
    await expect(canvas.getByText("8f3a21c4").tagName).toBe("DD");
    await expect(canvas.getByText("実行 ID").nextElementSibling).toBe(canvas.getByText("8f3a21c4"));
  },
};

// 広い幅では横に並び、狭い幅では 1 列に積む
export const Responsive: Story = {
  render: (args) => (
    <div>
      <div data-testid="wide" className="ui:w-200">
        <DescriptionList {...args} />
      </div>
      <div data-testid="narrow" className="ui:w-60">
        <DescriptionList {...args} />
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const tops = (id: string) =>
      [...canvas.getByTestId(id).querySelectorAll("dt")].map((e) => Math.round(e.getBoundingClientRect().top));
    await expect(new Set(tops("wide")).size).toBe(1);
    await expect(new Set(tops("narrow")).size).toBe(4);
  },
};

// 値は ReactNode (リンクやバッジも置ける)・長い値は折り返す
export const RichValue: Story = {
  args: {
    items: [
      {
        term: "保存先",
        description: <code>imports/orders/2026/12/25/very-long-name-without-any-break-points-0123456789</code>,
      },
      { term: "状態", description: "成功" },
    ],
  },
  render: (args) => (
    <div className="ui:w-60">
      <DescriptionList {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    const dd = canvas.getByText(/imports\/orders/).closest("dd") as HTMLElement;
    await expect(dd.scrollWidth).toBeLessThanOrEqual(dd.clientWidth);
  },
};

export const Dark: Story = { ...Default, globals: { theme: "dark" } };
