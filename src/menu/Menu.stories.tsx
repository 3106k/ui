import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, waitFor } from "storybook/test";
import { Button } from "../button/Button";
import { Menu, MenuItem, MenuSeparator } from "./Menu";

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
    await expect(screen.getAllByRole("menuitem")).toHaveLength(4 - 1);
    await expect(screen.getByRole("separator")).toBeInTheDocument();
    await waitFor(() => expect(menu).toContainElement(document.activeElement as HTMLElement));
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
    // フォーカスが入った項目から ↓ を押すたび、次の項目に移る (最後は先頭に戻る)
    const focused = () => document.activeElement?.textContent;
    const seen = new Set<string | null | undefined>([focused()]);
    for (let i = 0; i < 3 && !seen.has("失効"); i++) {
      const before = focused();
      await userEvent.keyboard("{ArrowDown}");
      await waitFor(() => expect(focused()).not.toBe(before));
      seen.add(focused());
    }
    await expect(screen.getByRole("menuitem", { name: "失効" })).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

export const RowActionsDark: Story = {
  globals: { theme: "dark" },
  play: async ({ canvas, userEvent }) => {
    await openAndSettle(canvas, userEvent);
    // 危険な項目 (danger / danger-subtle) のコントラストも見るため、ハイライトさせて終える
    await userEvent.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");
    await waitFor(() => expect(screen.getByRole("menuitem", { name: "失効" })).toHaveFocus());
  },
};
