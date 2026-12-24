import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Separator } from "./Separator";

const meta: Meta<typeof Separator> = { component: Separator };
export default meta;
type Story = StoryObj<typeof meta>;

export const Horizontal: Story = {
  render: (args) => (
    <div className="ui:text-body">
      <p className="ui:m-0">請求</p>
      <Separator {...args} className="ui:my-2" />
      <p className="ui:m-0">使用量</p>
    </div>
  ),
  play: async ({ canvas }) => {
    const sep = canvas.getByRole("separator");
    await expect(sep).toHaveAttribute("aria-orientation", "horizontal");
    await expect(getComputedStyle(sep).height).toBe("1px");
  },
};

export const Vertical: Story = {
  args: { orientation: "vertical" },
  render: (args) => (
    <div className="ui:flex ui:h-6 ui:items-center ui:gap-3 ui:text-body">
      <span>概要</span>
      <Separator {...args} />
      <span>履歴</span>
    </div>
  ),
  play: async ({ canvas }) => {
    const sep = canvas.getByRole("separator");
    await expect(sep).toHaveAttribute("aria-orientation", "vertical");
    await expect(getComputedStyle(sep).width).toBe("1px");
  },
};

export const HorizontalDark: Story = { ...Horizontal, globals: { theme: "dark" } };
export const VerticalDark: Story = { ...Vertical, globals: { theme: "dark" } };
