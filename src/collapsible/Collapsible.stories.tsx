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
