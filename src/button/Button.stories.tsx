import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { Button } from "./Button";
import { ButtonLink } from "./ButtonLink";

const meta: Meta<typeof Button> = {
  component: Button,
  args: { children: "保存", onClick: fn() },
};
export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "保存" }));
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};
export const Secondary: Story = { args: { variant: "secondary", children: "キャンセル" } };
export const Danger: Story = { args: { variant: "danger", children: "削除" } };
export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button"));
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

// ダークでも a11y (コントラスト) を検査する
export const AllDark: Story = {
  globals: { theme: "dark" },
  render: (args) => (
    <div style={{ display: "flex", gap: 8 }}>
      <Button {...args} variant="primary">
        保存
      </Button>
      <Button {...args} variant="secondary">
        キャンセル
      </Button>
      <Button {...args} variant="danger">
        削除
      </Button>
    </div>
  ),
};

// preflight なしの利用側でも、UA の border-style (outset) が出ない。border が要らない variant は幅 0
export const NoUaBorder: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 8 }}>
      <Button variant="primary">保存</Button>
      <Button variant="secondary">キャンセル</Button>
      <Button variant="danger">削除</Button>
    </div>
  ),
  play: async ({ canvas }) => {
    for (const [name, width] of [
      ["保存", "0px"],
      ["キャンセル", "1px"],
      ["削除", "0px"],
    ] as const) {
      const style = getComputedStyle(canvas.getByRole("button", { name }));
      await expect(style.borderTopStyle).not.toBe("outset");
      await expect(style.borderTopStyle).toBe("solid");
      await expect(style.borderRightWidth).toBe(width);
    }
  },
};

// ボタンの見た目のリンク: role は link のまま
export const AsLink: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 8 }}>
      <ButtonLink href="/keys">キー一覧へ</ButtonLink>
      <ButtonLink href="/billing" variant="secondary">
        請求
      </ButtonLink>
      <Button variant="secondary">ボタン</Button>
      <ButtonLink render={<a href="/custom" />} variant="danger">
        差し替え
      </ButtonLink>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: /キー一覧へ|請求|差し替え/ })).toBeNull();
    const link = canvas.getByRole("link", { name: "キー一覧へ" });
    await expect(link).toHaveAttribute("href", "/keys");
    await expect(getComputedStyle(link).textDecorationLine).toBe("none");
    // <a> でも Button と同じ高さ (content-box だと secondary は border 分だけ高くなる)
    const height = canvas.getByRole("button", { name: "ボタン" }).getBoundingClientRect().height;
    await expect(height).toBe(32);
    for (const name of ["キー一覧へ", "請求", "差し替え"]) {
      await expect(canvas.getByRole("link", { name }).getBoundingClientRect().height).toBe(height);
    }
    await expect(canvas.getByRole("link", { name: "差し替え" })).toHaveAttribute("href", "/custom");
  },
};

export const AsLinkDark: Story = { ...AsLink, globals: { theme: "dark" } };
