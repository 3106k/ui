import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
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

// セルの削除 → 「元に戻す」
function UndoButtons() {
  const toast = useToast();
  const [state, setState] = useState("削除済み");
  const [restored, setRestored] = useState(0);
  return (
    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
      <Button
        variant="secondary"
        onClick={() => {
          setState("削除済み");
          toast.success("セルを削除しました", undefined, {
            action: {
              label: "元に戻す",
              onClick: () => {
                setState("復元した");
                setRestored((n) => n + 1);
              },
            },
          });
        }}
      >
        セルを削除
      </Button>
      <Button
        variant="danger"
        onClick={() =>
          toast.error("保存できませんでした", "通信エラー", {
            action: { label: "再試行", onClick: () => setState("再試行した") },
          })
        }
      >
        保存 (エラー)
      </Button>
      <span>状態: {state}</span>
      <span>復元: {restored}回</span>
    </div>
  );
}

const meta: Meta = {
  render: () => (
    <ToastProvider>
      <RevokeButtons />
      <UndoButtons />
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

const errorTimeout = 1500;

export const ErrorAutoDismiss: Story = {
  render: () => (
    <ToastProvider errorTimeout={errorTimeout}>
      <RevokeButtons />
    </ToastProvider>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "失効 (エラー)" }));
    const title = await screen.findByRole("heading", { name: "失効できませんでした" });
    const dialog = await screen.findByRole("dialog");
    await userEvent.hover(dialog);
    await new Promise((resolve) => setTimeout(resolve, errorTimeout));
    await expect(title).toBeInTheDocument();
    await expect(dialog).not.toHaveAttribute("data-ending-style");
    await userEvent.unhover(dialog);
    await waitFor(() => expect(title).not.toBeInTheDocument(), { timeout: 4000 });
  },
};

export const ErrorWithActionStays: Story = {
  render: () => (
    <ToastProvider errorTimeout={errorTimeout}>
      <UndoButtons />
    </ToastProvider>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "保存 (エラー)" }));
    const title = await settled("保存できませんでした");
    await new Promise((resolve) => setTimeout(resolve, 2500));
    await expect(title).toBeVisible();
  },
};

export const SuccessDark: Story = { ...Success, globals: { theme: "dark" } };
export const ErrorDark: Story = { ...ErrorToast, globals: { theme: "dark" } };

// 「元に戻す」: 押すと onClick を呼んでトーストを閉じる
export const Undo: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "セルを削除" }));
    await settled("セルを削除しました");
    const undo = await screen.findByRole("button", { name: "元に戻す" });
    await userEvent.click(undo);
    await expect(canvas.getByText("状態: 復元した")).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole("heading", { name: "セルを削除しました" })).toBeNull());
  },
};

export const UndoDark: Story = { ...Undo, globals: { theme: "dark" } };

export const UndoKeyboard: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "セルを削除" }));
    await settled("セルを削除しました");
    const undo = await screen.findByRole("button", { name: "元に戻す" });
    // トースト内: 操作 → 閉じる の順で Tab が届く
    undo.focus();
    await userEvent.tab();
    await expect(screen.getByRole("button", { name: "閉じる" })).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(undo).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByText("状態: 復元した")).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole("heading", { name: "セルを削除しました" })).toBeNull());
  },
};

// ボタンのある成功トーストは、既定の 5 秒では消えない (押す時間を取る)。エラーは閉じるまで残り、ボタンも置ける
export const UndoStays: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "セルを削除" }));
    await userEvent.click(canvas.getByRole("button", { name: "保存 (エラー)" }));
    await settled("保存できませんでした");
    await new Promise((r) => setTimeout(r, 6000));
    await expect(screen.getByRole("button", { name: "元に戻す" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "再試行" }));
    await expect(canvas.getByText("状態: 再試行した")).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole("heading", { name: "保存できませんでした" })).toBeNull());
  },
};

// ボタンを付けないトーストはこれまでどおり (ボタンなし)
export const NoActionByDefault: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "失効 (成功)" }));
    await settled("「CI 用」を失効しました");
    await expect(screen.queryByRole("button", { name: "元に戻す" })).toBeNull();
  },
};

// 閉じるトランジション中に素早く 2 回押しても、onClick は 1 回だけ
export const UndoOnce: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "セルを削除" }));
    await settled("セルを削除しました");
    const undo = await screen.findByRole("button", { name: "元に戻す" });
    await userEvent.dblClick(undo);
    await waitFor(() => expect(screen.queryByRole("heading", { name: "セルを削除しました" })).toBeNull());
    await expect(canvas.getByText("復元: 1回")).toBeInTheDocument();
  },
};
