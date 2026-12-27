import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, screen, waitFor } from "storybook/test";
import { Menu, MenuItem } from "../menu/Menu";
import { Toolbar, ToolbarButton, ToolbarIconButton, ToolbarSeparator } from "./Toolbar";

const Icon = ({ d }: { d: string }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d={d} />
  </svg>
);

// micro-dp のセルの右上のボタン (実行・上へ・下へ・削除・その他)
function Cell({ onPick }: { onPick?: (s: string) => void }) {
  return (
    <div className="ui:flex ui:items-center ui:gap-3 ui:text-body">
      <button type="button">前</button>
      <Toolbar aria-label="セルの操作">
        <ToolbarButton size="sm" variant="primary" onClick={() => onPick?.("実行")}>
          実行
        </ToolbarButton>
        <ToolbarSeparator />
        <ToolbarIconButton size="sm" aria-label="上へ" onClick={() => onPick?.("上へ")}>
          <Icon d="m18 15-6-6-6 6" />
        </ToolbarIconButton>
        <ToolbarIconButton size="sm" aria-label="下へ" disabled>
          <Icon d="m6 9 6 6 6-6" />
        </ToolbarIconButton>
        <Menu
          trigger={
            <ToolbarIconButton size="sm" aria-label="その他">
              ⋯
            </ToolbarIconButton>
          }
        >
          <MenuItem onClick={() => onPick?.("複製")}>複製</MenuItem>
          <MenuItem tone="danger" onClick={() => onPick?.("削除")}>
            削除
          </MenuItem>
        </Menu>
      </Toolbar>
      <button type="button">後</button>
    </div>
  );
}

const meta: Meta<typeof Toolbar> = { component: Toolbar };
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => <Cell />,
  play: async ({ canvas }) => {
    const bar = canvas.getByRole("toolbar", { name: "セルの操作" });
    await expect(bar).toHaveAttribute("aria-orientation", "horizontal");
    await expect(canvas.getAllByRole("separator")).toHaveLength(1);
    await expect(canvas.getByRole("button", { name: "実行" })).toBeInTheDocument();
  },
};

export const Dark: Story = { ...Default, globals: { theme: "dark" } };

export const Keyboard: Story = {
  render: () => {
    const [picked, setPicked] = useState("-");
    return (
      <>
        <Cell onPick={setPicked} />
        <p>実行: {picked}</p>
      </>
    );
  },
  play: async ({ canvas, userEvent }) => {
    const run = canvas.getByRole("button", { name: "実行" });
    const up = canvas.getByRole("button", { name: "上へ" });
    const down = canvas.getByRole("button", { name: "下へ" });
    const more = canvas.getByRole("button", { name: "その他" });
    // Tab は 1 回で入り、もう 1 回で出る
    canvas.getByRole("button", { name: "前" }).focus();
    await userEvent.tab();
    await expect(run).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "後" })).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(run).toHaveFocus();
    // ← → で移る。区切りは飛ばし、disabled も止まる。端で反対側へ回る
    await userEvent.keyboard("{ArrowRight}");
    await expect(up).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(down).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(more).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(run).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(more).toHaveFocus();
    // Enter で実行
    await userEvent.keyboard("{ArrowRight}{ArrowRight}{Enter}");
    await expect(canvas.getByText("実行: 上へ")).toBeInTheDocument();
    // Menu の trigger もツールバーの一員: Enter で開き、↓ Enter で実行、閉じるとボタンへ戻る
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}{Enter}");
    const menu = await screen.findByRole("menu");
    await waitFor(() => expect(menu).toContainElement(document.activeElement as HTMLElement));
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await waitFor(() => expect(canvas.getByText("実行: 削除")).toBeInTheDocument());
    await waitFor(() => expect(more).toHaveFocus());
    // 入ったあとの Tab は、最後にいたボタンへ戻る
    await userEvent.tab();
    await userEvent.tab({ shift: true });
    await expect(more).toHaveFocus();
  },
};
