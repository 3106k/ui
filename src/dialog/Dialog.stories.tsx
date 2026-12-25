import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, screen, waitFor } from "storybook/test";
import { Button } from "../button/Button";
import { Dialog, DialogClose } from "./Dialog";

const meta: Meta<typeof Dialog> = {
  component: Dialog,
  args: {
    trigger: <Button variant="danger">ユーザーを削除</Button>,
    title: "ユーザーを削除しますか？",
    description: "この操作は取り消せません。",
    footer: (
      <>
        <DialogClose render={<Button variant="secondary" />}>キャンセル</DialogClose>
        <DialogClose render={<Button variant="danger" />}>削除する</DialogClose>
      </>
    ),
  },
};
export default meta;
type Story = StoryObj<typeof meta>;

// 開いて、開くトランジションが終わる (data-starting-style が外れ opacity 1) まで待つ。
// a11y 検査は play の後に走るので、これを待たないと半透明のダイアログを検査してしまう。
async function openAndSettle(
  canvas: Parameters<NonNullable<Story["play"]>>[0]["canvas"],
  userEvent: Parameters<NonNullable<Story["play"]>>[0]["userEvent"],
) {
  const trigger = canvas.getByRole("button", { name: "ユーザーを削除" });
  await userEvent.click(trigger);
  const dialog = await screen.findByRole("dialog", { name: "ユーザーを削除しますか？" });
  await waitFor(() => {
    expect(dialog).not.toHaveAttribute("data-starting-style");
    expect(getComputedStyle(dialog).opacity).toBe("1");
  });
  return { trigger, dialog };
}

// 開いた状態のまま終える (a11y 検査が開いたダイアログに当たる)。フォーカスがダイアログ内に入る
export const Confirm: Story = {
  play: async ({ canvas, userEvent }) => {
    const { dialog } = await openAndSettle(canvas, userEvent);
    await waitFor(() => expect(dialog).toContainElement(document.activeElement as HTMLElement));
  },
};

// 開く → Escape で閉じてトリガーにフォーカスが戻る
export const CloseWithEscape: Story = {
  play: async ({ canvas, userEvent }) => {
    const { trigger } = await openAndSettle(canvas, userEvent);
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

// ダークでも開いた状態の a11y (コントラスト) を検査する
export const ConfirmDark: Story = {
  globals: { theme: "dark" },
  play: async ({ canvas, userEvent }) => {
    await openAndSettle(canvas, userEvent);
  },
};

// trigger なし: open / onOpenChange だけで開閉する (メニュー項目などの別の場所から開く)
function Controlled() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>外から開く</Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="外から開いた確認"
        footer={<DialogClose render={<Button variant="secondary" />}>閉じる</DialogClose>}
      />
    </>
  );
}

export const WithoutTrigger: Story = {
  render: () => <Controlled />,
  play: async ({ canvas, userEvent }) => {
    await expect(screen.queryByRole("dialog")).toBeNull();
    const opener = canvas.getByRole("button", { name: "外から開く" });
    await userEvent.click(opener);
    const dialog = await screen.findByRole("dialog", { name: "外から開いた確認" });
    await waitFor(() => {
      expect(dialog).not.toHaveAttribute("data-starting-style");
      expect(getComputedStyle(dialog).opacity).toBe("1");
    });
    // 開く元の要素は dialog 側の trigger ではないので、閉じるとフォーカスは元の要素に戻る
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(opener).toHaveFocus());
  },
};
