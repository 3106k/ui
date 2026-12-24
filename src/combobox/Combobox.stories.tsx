import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, waitFor } from "storybook/test";
import { Combobox } from "./Combobox";

const meta: Meta<typeof Combobox> = {
  component: Combobox,
  args: {
    label: "請求先の国",
    placeholder: "国名で絞り込み",
    options: [
      { value: "jp", label: "日本" },
      { value: "us", label: "アメリカ合衆国" },
      { value: "gb", label: "イギリス" },
      { value: "de", label: "ドイツ" },
      { value: "fr", label: "フランス" },
      { value: "sg", label: "シンガポール" },
    ],
  },
};
export default meta;
type Story = StoryObj<typeof meta>;
type Ctx = Parameters<NonNullable<Story["play"]>>[0];

// ポップアップが開き、開くトランジションが終わる (data-starting-style が外れ opacity 1) まで待つ
async function settle() {
  const listbox = await screen.findByRole("listbox");
  const popup = listbox.parentElement as HTMLElement; // Popup
  await waitFor(() => {
    expect(popup).not.toHaveAttribute("data-starting-style");
    expect(getComputedStyle(popup).opacity).toBe("1");
  });
  return listbox;
}

// 入力で絞り込み → ↓ → Enter で選ぶ
export const FilterAndSelect: Story = {
  args: { description: "請求書に載る国です。" },
  play: async ({ canvas, userEvent }: Ctx) => {
    const input = canvas.getByRole("combobox", { name: "請求先の国" });
    await userEvent.type(input, "ド");
    await settle();
    await expect(screen.getAllByRole("option")).toHaveLength(1);
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await waitFor(() => expect(input).toHaveValue("ドイツ"));
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull());
  },
};

// 開いたまま Escape で閉じる
export const CloseWithEscape: Story = {
  play: async ({ canvas, userEvent }: Ctx) => {
    const input = canvas.getByRole("combobox", { name: "請求先の国" });
    await userEvent.click(input);
    await settle();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull());
  },
};

// 開いた状態のまま終える (a11y 検査がポップアップに当たる)
export const Open: Story = {
  play: async ({ canvas, userEvent }: Ctx) => {
    await userEvent.click(canvas.getByRole("button", { name: "候補を開く" }));
    await settle();
    await expect(screen.getAllByRole("option")).toHaveLength(6);
  },
};

// 該当なしのとき「候補がありません」を出す
export const Empty: Story = {
  play: async ({ canvas, userEvent }: Ctx) => {
    await userEvent.type(canvas.getByRole("combobox", { name: "請求先の国" }), "zzz");
    await settle().catch(() => undefined);
    await expect(await screen.findByText("該当する候補がありません")).toBeVisible();
  },
};

export const WithError: Story = {
  args: { error: "請求先の国を選んでください", required: true },
  play: async ({ canvas }: Ctx) => {
    const input = canvas.getByRole("combobox", { name: "請求先の国" });
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await expect(input).toHaveAccessibleDescription("請求先の国を選んでください");
  },
};

export const ClassNameOnFrame: Story = {
  args: { className: "outer-frame" },
  play: async ({ canvas }: Ctx) => {
    const input = canvas.getByRole("combobox", { name: "請求先の国" });
    await expect(input.closest(".outer-frame")).not.toBeNull();
    await expect(input).not.toHaveClass("outer-frame");
  },
};

export const Disabled: Story = { args: { disabled: true, defaultValue: "jp" } };

export const OpenDark: Story = {
  globals: { theme: "dark" },
  play: async ({ canvas, userEvent }: Ctx) => {
    await userEvent.click(canvas.getByRole("button", { name: "候補を開く" }));
    await settle();
  },
};

export const ErrorDark: Story = {
  globals: { theme: "dark" },
  args: { description: "請求書に載る国", error: "請求先の国を選んでください" },
};
