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

// 処理中: Spinner・押せない・aria-busy。幅は通常のときと同じ
export const Loading: Story = {
  render: (args) => (
    <div className="ui:flex ui:items-start ui:gap-2">
      <Button {...args}>保存</Button>
      <Button {...args} loading>
        保存
      </Button>
      <Button {...args} variant="secondary" loading>
        キャンセル
      </Button>
    </div>
  ),
  play: async ({ args, canvas, userEvent }) => {
    const [idle, busy, secondary] = canvas.getAllByRole("button");
    await expect(busy).toHaveAttribute("aria-busy", "true");
    await expect(busy).toHaveAttribute("aria-disabled", "true");
    await expect(idle).not.toHaveAttribute("aria-busy");
    await expect(busy.querySelector("svg")).not.toBeNull();
    await expect(busy).toHaveAccessibleName("保存");
    await expect(busy.getBoundingClientRect().width).toBe(idle.getBoundingClientRect().width);
    await expect(busy.getBoundingClientRect().height).toBe(idle.getBoundingClientRect().height);
    await userEvent.click(busy);
    await userEvent.click(secondary as HTMLElement);
    await expect(args.onClick).not.toHaveBeenCalled();
    await userEvent.click(idle as HTMLElement);
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};

// 処理中でもフォーカスは残り、Enter でも送信されない
export const LoadingKeepsFocus: Story = {
  args: { loading: true },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole("button")).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

// 利用側の aria-* は消さない
export const LoadingKeepsAria: Story = {
  args: { loading: true, "aria-describedby": "hint" },
  render: (args) => (
    <>
      <Button {...args} />
      <p id="hint">保存しています</p>
    </>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button")).toHaveAccessibleDescription("保存しています");
  },
};

export const LoadingDark: Story = { ...Loading, globals: { theme: "dark" } };

// loading と disabled が重なったら disabled が優先: 本物の disabled (フォーカスされない)・Spinner なし・aria-busy なし
export const LoadingAndDisabled: Story = {
  args: { loading: true, disabled: true },
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole("button");
    await expect(button).toBeDisabled();
    await expect(button).not.toHaveAttribute("aria-busy");
    await expect(button.querySelector("svg")).toBeNull();
    await userEvent.tab();
    await expect(button).not.toHaveFocus();
  },
};
