import type { Meta, StoryObj } from "@storybook/react-vite";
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

export const Confirm: Story = {
  // 開く → フォーカスがダイアログ内に入る → Escape で閉じてトリガーにフォーカスが戻る
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "ユーザーを削除" });
    await userEvent.click(trigger);
    const dialog = await screen.findByRole("dialog", { name: "ユーザーを削除しますか？" });
    await waitFor(() => expect(dialog).toContainElement(document.activeElement as HTMLElement));
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};
