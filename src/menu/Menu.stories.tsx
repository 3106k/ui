import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, waitFor } from "storybook/test";
import { Button } from "../button/Button";
import { Menu, MenuItem, MenuLinkItem, MenuSeparator } from "./Menu";

// API キー一覧の行の操作メニュー
const meta: Meta<typeof Menu> = {
  component: Menu,
  args: {
    trigger: (
      <Button variant="secondary" aria-label="本番サーバー の操作" className="ui:w-8 ui:px-0">
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" fill="currentColor">
          <circle cx="2.5" cy="7" r="1.25" />
          <circle cx="7" cy="7" r="1.25" />
          <circle cx="11.5" cy="7" r="1.25" />
        </svg>
      </Button>
    ),
    children: (
      <>
        <MenuItem>コピー</MenuItem>
        <MenuItem>名前を変更</MenuItem>
        <MenuSeparator />
        <MenuItem tone="danger">失効</MenuItem>
      </>
    ),
  },
};
export default meta;
type Story = StoryObj<typeof meta>;

// 開いて、開くトランジションが終わるまで待つ (a11y 検査は play の後に走る)
async function openAndSettle(
  canvas: Parameters<NonNullable<Story["play"]>>[0]["canvas"],
  userEvent: Parameters<NonNullable<Story["play"]>>[0]["userEvent"],
) {
  const trigger = canvas.getByRole("button", { name: "本番サーバー の操作" });
  await userEvent.click(trigger);
  const menu = await screen.findByRole("menu");
  await waitFor(() => {
    expect(menu).not.toHaveAttribute("data-starting-style");
    expect(getComputedStyle(menu).opacity).toBe("1");
  });
  return { trigger, menu };
}

export const RowActions: Story = {
  play: async ({ canvas, userEvent }) => {
    const { menu } = await openAndSettle(canvas, userEvent);
    await expect(screen.getAllByRole("menuitem")).toHaveLength(3);
    await expect(screen.getByRole("separator")).toBeInTheDocument();
    await waitFor(() => expect(menu).toContainElement(document.activeElement as HTMLElement));
    // 危険な項目 (danger / danger-subtle) のハイライト時のコントラストも a11y 検査に載せる
    await userEvent.keyboard("{End}");
    await waitFor(() => expect(screen.getByRole("menuitem", { name: "失効" })).toHaveFocus());
  },
};

// リンクの項目は render で <a> (利用側はルーターの Link) を渡す
export const WithLink: Story = {
  args: {
    children: (
      <>
        <MenuLinkItem render={<a href="#details" />}>詳細を開く</MenuLinkItem>
        <MenuItem>コピー</MenuItem>
      </>
    ),
  },
  play: async ({ canvas, userEvent }) => {
    await openAndSettle(canvas, userEvent);
    await expect(screen.getByRole("menuitem", { name: "詳細を開く" })).toHaveAttribute("href", "#details");
  },
};

// Enter で開き、↓ で項目を移動し、Escape で閉じてトリガーにフォーカスが戻る
export const KeyboardNavigation: Story = {
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "本番サーバー の操作" });
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    const menu = await screen.findByRole("menu");
    await waitFor(() => expect(menu).toContainElement(document.activeElement as HTMLElement));
    // End で最後の「失効」、↑ で区切り線を飛ばして「名前を変更」
    await userEvent.keyboard("{End}");
    await waitFor(() => expect(screen.getByRole("menuitem", { name: "失効" })).toHaveFocus());
    await userEvent.keyboard("{ArrowUp}");
    await waitFor(() => expect(screen.getByRole("menuitem", { name: "名前を変更" })).toHaveFocus());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

export const RowActionsDark: Story = {
  globals: { theme: "dark" },
  play: async ({ canvas, userEvent }) => {
    await openAndSettle(canvas, userEvent);
    await userEvent.keyboard("{End}");
    await waitFor(() => expect(screen.getByRole("menuitem", { name: "失効" })).toHaveFocus());
  },
};
