import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Button } from "../button/Button";
import { Alert } from "./Alert";

const meta: Meta<typeof Alert> = { component: Alert };
export default meta;
type Story = StoryObj<typeof meta>;

// ページ上部のお知らせ。静的なので role なし
export const Notice: Story = {
  args: {
    tone: "info",
    title: "お知らせ",
    children: "live キーの値は作成時に一度だけ表示されます。安全な場所に保管してください。",
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("お知らせ")).toBeInTheDocument();
    await expect(canvas.queryByRole("alert")).toBeNull();
    await expect(canvas.queryByRole("status")).toBeNull();
  },
};

// 重要なエラーだけ role="alert"
export const ErrorAlert: Story = {
  args: {
    tone: "danger",
    role: "alert",
    title: "API キーを読み込めませんでした",
    children: "通信がタイムアウトしました。時間をおいて再試行してください。",
    action: <Button variant="secondary">再試行</Button>,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent("API キーを読み込めませんでした");
    await expect(canvas.getByRole("button", { name: "再試行" })).toBeInTheDocument();
  },
};

export const Warning: Story = {
  args: { tone: "warning", title: "CI 用キーの期限が近づいています", children: "2026-12-31 に失効します。" },
};

export const Success: Story = {
  args: { tone: "success", role: "status", children: "保存しました。" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent("保存しました。");
  },
};

// toneLabel="" なら前置しない (": " が残らない)
export const EmptyToneLabel: Story = {
  args: { toneLabel: "", title: "メンテナンス", children: "今夜 2:00 から" },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.textContent).not.toContain(": ");
    await expect(canvasElement.textContent).toBe("メンテナンス今夜 2:00 から");
  },
};

export const ToneLabelPrefix: Story = {
  args: { tone: "danger", title: "失敗" },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.textContent).toContain("エラー: 失敗");
  },
};

export const NoticeDark: Story = { ...Notice, globals: { theme: "dark" } };
export const ErrorAlertDark: Story = { ...ErrorAlert, globals: { theme: "dark" } };
export const WarningDark: Story = { ...Warning, globals: { theme: "dark" } };
export const SuccessDark: Story = { ...Success, globals: { theme: "dark" } };
