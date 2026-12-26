import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, waitFor } from "storybook/test";
import { Button } from "../button/Button";
import { Popover } from "./Popover";

// キーの詳細を出すポップオーバー
const meta: Meta<typeof Popover> = {
  component: Popover,
  args: {
    trigger: <Button variant="secondary">詳細</Button>,
    title: "本番サーバー",
    children: (
      <dl className="ui:grid ui:grid-cols-[auto_1fr] ui:gap-x-3 ui:gap-y-1">
        <dt className="ui:text-muted">prefix</dt>
        <dd className="ui:font-mono">mk_live_4f9a…</dd>
        <dt className="ui:text-muted">作成日</dt>
        <dd>2026-03-12</dd>
        <dt className="ui:text-muted">最終使用</dt>
        <dd>2 分前</dd>
      </dl>
    ),
  },
};
export default meta;
type Story = StoryObj<typeof meta>;

async function openAndSettle(
  canvas: Parameters<NonNullable<Story["play"]>>[0]["canvas"],
  userEvent: Parameters<NonNullable<Story["play"]>>[0]["userEvent"],
) {
  const trigger = canvas.getByRole("button", { name: "詳細" });
  await userEvent.click(trigger);
  const popup = await screen.findByRole("dialog", { name: "本番サーバー" });
  await waitFor(() => {
    expect(popup).not.toHaveAttribute("data-starting-style");
    expect(getComputedStyle(popup).opacity).toBe("1");
  });
  return { trigger, popup };
}

export const KeyDetails: Story = {
  play: async ({ canvas, userEvent }) => {
    const { popup } = await openAndSettle(canvas, userEvent);
    await expect(popup).toHaveTextContent("mk_live_4f9a…");
    // 開いた直後にフォーカスがポップアップの中に入る
    await waitFor(() => expect(popup).toContainElement(document.activeElement as HTMLElement));
  },
};

// Escape で閉じてトリガーにフォーカスが戻る
export const CloseWithEscape: Story = {
  play: async ({ canvas, userEvent }) => {
    const { trigger } = await openAndSettle(canvas, userEvent);
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

// 閉じるボタンでも閉じる
export const CloseWithButton: Story = {
  play: async ({ canvas, userEvent }) => {
    const { trigger } = await openAndSettle(canvas, userEvent);
    await userEvent.click(screen.getByRole("button", { name: "閉じる" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

export const KeyDetailsDark: Story = {
  globals: { theme: "dark" },
  play: async ({ canvas, userEvent }) => {
    await openAndSettle(canvas, userEvent);
  },
};

// ポップアップはフォーカスリング (4px) より外に出る: 開いたボタンと重ならない
export const GapFromTrigger: Story = {
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "詳細" });
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    const popup = await screen.findByRole("dialog", { name: "本番サーバー" });
    await waitFor(() => expect(getComputedStyle(popup).opacity).toBe("1"));
    const t = trigger.getBoundingClientRect();
    const p = popup.getBoundingClientRect();
    await expect(p.top >= t.bottom ? p.top - t.bottom : t.top - p.bottom).toBeGreaterThanOrEqual(8);
  },
};
