import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { IconButton } from "../index";
import { hoverStyle } from "../testing/hoverStyle";

const dots = (
  <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" fill="currentColor">
    <circle cx="2.5" cy="7" r="1.25" />
    <circle cx="7" cy="7" r="1.25" />
    <circle cx="11.5" cy="7" r="1.25" />
  </svg>
);

const meta: Meta<typeof IconButton> = {
  component: IconButton,
  args: { "aria-label": "本番サーバー の操作", children: dots, onClick: fn() },
};
export default meta;
type Story = StoryObj<typeof meta>;

// aria-label が名前になり、クリックできる。既定は 32px の正方形
export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole("button", { name: "本番サーバー の操作" });
    await expect(button.getBoundingClientRect().width).toBe(32);
    await expect(button.getBoundingClientRect().height).toBe(32);
    // 枠は無く、ホバーで地の色が付く
    await expect(getComputedStyle(button).borderTopWidth).toBe("0px");
    await expect(getComputedStyle(button).backgroundColor).toBe("rgba(0, 0, 0, 0)");
    await expect(hoverStyle(button, "background-color")).toContain("--ui-color-surface-muted");
    await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};

// 表の行の中で使う小さい形 (24px)
export const Small: Story = {
  args: { size: "sm" },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "本番サーバー の操作" });
    await expect(button.getBoundingClientRect().width).toBe(24);
    await expect(button.getBoundingClientRect().height).toBe(24);
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button"));
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

export const Dark: Story = {
  globals: { theme: "dark" },
  render: (args) => (
    <div style={{ display: "flex", gap: 8 }}>
      <IconButton {...args} />
      <IconButton {...args} size="sm" aria-label="小さい操作" />
    </div>
  ),
};
