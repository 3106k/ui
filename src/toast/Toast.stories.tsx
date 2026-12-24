import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, waitFor } from "storybook/test";
import { Button } from "../button/Button";
import { ToastProvider, useToast } from "./Toast";

function RevokeButtons() {
  const toast = useToast();
  return (
    <div style={{ display: "flex", gap: 8 }}>
      <Button
        variant="secondary"
        onClick={() => toast.success("「CI 用」を失効しました", "このキーでのリクエストは 401 で拒否されます。")}
      >
        失効 (成功)
      </Button>
      <Button
        variant="danger"
        onClick={() => toast.error("失効できませんでした", "通信がタイムアウトしました。再試行してください。")}
      >
        失効 (エラー)
      </Button>
    </div>
  );
}

const meta: Meta = {
  render: () => (
    <ToastProvider>
      <RevokeButtons />
    </ToastProvider>
  ),
};
export default meta;
type Story = StoryObj<typeof meta>;

// 表示と、開くトランジション完了 (半透明のまま a11y 検査しない) まで待つ
async function settled(text: string) {
  const el = await screen.findByRole("heading", { name: text });
  const root = el.closest("[role]") ?? el;
  await waitFor(() => {
    expect(root).not.toHaveAttribute("data-starting-style");
    expect(getComputedStyle(root).opacity).toBe("1");
  });
  return el;
}

export const Success: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "失効 (成功)" }));
    await settled("「CI 用」を失効しました");
  },
};

export const ErrorToast: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "失効 (エラー)" }));
    await settled("失効できませんでした");
  },
};

export const CloseToast: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "失効 (成功)" }));
    await settled("「CI 用」を失効しました");
    // Close は通知を展開する (hover / フォーカス) まで aria-hidden (Base UI の仕様)
    await userEvent.hover(await screen.findByRole("dialog"));
    await userEvent.click(await screen.findByRole("button", { name: "閉じる" }));
    await waitFor(() => expect(screen.queryByRole("heading", { name: "「CI 用」を失効しました" })).toBeNull());
  },
};

// 閉じるボタンに UA の背景・枠が出ない
export const CloseNoUaChrome: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "失効 (成功)" }));
    await settled("「CI 用」を失効しました");
    await userEvent.hover(await screen.findByRole("dialog"));
    const close = await screen.findByRole("button", { name: "閉じる" });
    const style = getComputedStyle(close);
    await expect(style.borderTopStyle).toBe("solid");
    await expect(style.borderTopWidth).toBe("0px");
    await expect(style.backgroundColor).toBe("rgba(0, 0, 0, 0)");
  },
};

// Tab で Close に届くとフォーカスが乗り、aria-hidden が外れる
// (axe はトーストをモーダル扱いして aria-hidden-focus を検査しないので、ここで確かめる)
export const KeyboardClose: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "失効 (成功)" }));
    await settled("「CI 用」を失効しました");
    for (let i = 0; i < 6 && document.activeElement?.getAttribute("aria-label") !== "閉じる"; i++) {
      await userEvent.tab();
    }
    const close = await screen.findByRole("button", { name: "閉じる" });
    await expect(close).toHaveFocus();
    await expect(close).not.toHaveAttribute("aria-hidden", "true");
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(screen.queryByRole("heading", { name: "「CI 用」を失効しました" })).toBeNull());
  },
};

export const Region: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "失効 (成功)" }));
    await expect(await screen.findByRole("region", { name: "通知" })).toBeInTheDocument();
  },
};

// エラーは閉じるまで残る。成功は既定の 5 秒で消える (同じ時点で対比する)
export const ErrorStays: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "失効 (成功)" }));
    await userEvent.click(canvas.getByRole("button", { name: "失効 (エラー)" }));
    await settled("失効できませんでした");
    await waitFor(() => expect(screen.queryByRole("heading", { name: "「CI 用」を失効しました" })).toBeNull(), {
      timeout: 8000,
    });
    await expect(screen.getByRole("heading", { name: "失効できませんでした" })).toBeInTheDocument();
  },
};

export const SuccessDark: Story = { ...Success, globals: { theme: "dark" } };
export const ErrorDark: Story = { ...ErrorToast, globals: { theme: "dark" } };
