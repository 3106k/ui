import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { Collapsible } from "./Collapsible";

// 詳細設定
const meta: Meta<typeof Collapsible> = {
  component: Collapsible,
  args: { title: "詳細設定" },
  render: (args) => (
    <Collapsible {...args}>
      <p className="ui:m-0 ui:text-muted">タイムアウトは 30 秒、再試行は 3 回までです。</p>
    </Collapsible>
  ),
};
export default meta;
type Story = StoryObj<typeof meta>;

async function openAndSettle(
  canvas: Parameters<NonNullable<Story["play"]>>[0]["canvas"],
  userEvent: Parameters<NonNullable<Story["play"]>>[0]["userEvent"],
) {
  const trigger = canvas.getByRole("button", { name: "詳細設定" });
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await userEvent.click(trigger);
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  const text = await canvas.findByText(/タイムアウト/);
  const panel = text.closest("[id]") as HTMLElement;
  await waitFor(() => {
    expect(panel).not.toHaveAttribute("data-starting-style");
    expect(getComputedStyle(panel).height).not.toBe("0px");
  });
  return trigger;
}

// 開いた状態のまま終える
export const AdvancedSettings: Story = {
  play: async ({ canvas, userEvent }) => {
    await openAndSettle(canvas, userEvent);
  },
};

export const Keyboard: Story = {
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "詳細設定" });
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await userEvent.keyboard(" ");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  },
};

export const Dark: Story = {
  globals: { theme: "dark" },
  play: AdvancedSettings.play,
};

// ツリーのフォルダー行: 幅いっぱい・本文の文字色・右に件数
export const FolderRow: Story = {
  args: {
    fullWidth: true,
    tone: "foreground",
    title: (
      <>
        <span>src</span>
        <span className="ui:ml-auto ui:font-normal ui:text-muted">12</span>
      </>
    ),
  },
  render: (args) => (
    <div className="ui:w-72">
      <Collapsible {...args}>
        <p className="ui:m-0 ui:text-muted">index.ts</p>
      </Collapsible>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "src 12" });
    const root = trigger.parentElement as HTMLElement;
    await expect(trigger.getBoundingClientRect().width).toBe(root.getBoundingClientRect().width);
    // 件数はトリガーの右端 (シェブロンの手前) に寄る
    await expect(canvas.getByText("12").getBoundingClientRect().right).toBeGreaterThan(
      trigger.getBoundingClientRect().right - 40,
    );
    // 文字色は primary ではなく foreground
    const probe = document.createElement("span");
    probe.className = "ui:text-foreground";
    root.append(probe);
    await expect(getComputedStyle(trigger).color).toBe(getComputedStyle(probe).color);
    probe.remove();
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
  },
};

export const FolderRowDark: Story = { ...FolderRow, globals: { theme: "dark" } };

// 既定は文字ぶんの幅・リンク色のまま
export const DefaultTrigger: Story = {
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: "詳細設定" });
    await expect(getComputedStyle(trigger).display).toBe("inline-flex");
    await expect(trigger.getBoundingClientRect().width).toBeLessThan(
      (trigger.parentElement as HTMLElement).getBoundingClientRect().width,
    );
  },
};
