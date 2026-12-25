import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useState } from "react";
import { expect, screen, waitFor } from "storybook/test";
import { Combobox, type ComboboxProps } from "./Combobox";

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
  return popup;
}

// 入力で絞り込み → ↓ を押さず Enter だけで選べる (autoHighlight)
export const FilterAndSelect: Story = {
  args: { description: "請求書に載る国です。" },
  play: async ({ canvas, userEvent }: Ctx) => {
    const input = canvas.getByRole("combobox", { name: "請求先の国" });
    await userEvent.type(input, "ド");
    await settle();
    await expect(screen.getAllByRole("option")).toHaveLength(1);
    await waitFor(() => expect(input).toHaveAttribute("aria-activedescendant", screen.getByRole("option").id));
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(input).toHaveValue("ドイツ"));
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull());
  },
};

// 入力で絞り込み → ↓ → Enter
export const ArrowDownAndSelect: Story = {
  play: async ({ canvas, userEvent }: Ctx) => {
    const input = canvas.getByRole("combobox", { name: "請求先の国" });
    await userEvent.type(input, "ン");
    await settle();
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await waitFor(() => expect(input).toHaveValue("シンガポール"));
  },
};

// options が後から読み込まれても defaultValue が当たる (送信値が空にならない)
function LateOptions(props: ComboboxProps) {
  const [options, setOptions] = useState<ComboboxProps["options"]>([]);
  useEffect(() => {
    const t = setTimeout(() => setOptions(props.options), 50);
    return () => clearTimeout(t);
  }, [props.options]);
  return <Combobox {...props} options={options} />;
}
export const LateOptionsKeepDefault: Story = {
  render: (args) => <LateOptions {...args} defaultValue="de" name="country" />,
  play: async ({ canvas }: Ctx) => {
    const input = canvas.getByRole("combobox", { name: "請求先の国" });
    await waitFor(() => expect(input).toHaveValue("ドイツ"));
    const hidden = document.querySelector<HTMLInputElement>('input[name="country"]');
    await expect(hidden?.value).toBe("de");
  },
};

// 親が毎回 options を作り直しても、選択の印が保たれる
function Rebuilt(props: ComboboxProps) {
  // 描画のたびに options を新しい配列・新しいオブジェクトで作り直す。マウント後にも再描画させる
  const [, setN] = useState(0);
  useEffect(() => setN(1), []);
  return <Combobox {...props} options={props.options.map((o) => ({ ...o }))} />;
}
export const RebuiltOptionsKeepSelection: Story = {
  render: (args) => <Rebuilt {...args} defaultValue="fr" />,
  play: async ({ canvas, userEvent }: Ctx) => {
    await userEvent.click(canvas.getByRole("button", { name: "請求先の国の候補を開く" }));
    await settle();
    await waitFor(() =>
      expect(screen.getByRole("option", { name: "フランス" })).toHaveAttribute("aria-selected", "true"),
    );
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
    await userEvent.click(canvas.getByRole("button", { name: "請求先の国の候補を開く" }));
    await settle();
    await expect(screen.getAllByRole("option")).toHaveLength(6);
    // 空表示の live region は候補があっても表示したまま (display:none にしない)
    await expect(screen.getByRole("status")).toBeInTheDocument();
  },
};

// 該当なしのとき「候補がありません」を出す (role=status で読み上げられる)
export const Empty: Story = {
  play: async ({ canvas, userEvent }: Ctx) => {
    await userEvent.type(canvas.getByRole("combobox", { name: "請求先の国" }), "zzz");
    const popup = screen.getByRole("status").closest("[data-starting-style], div") as HTMLElement;
    await waitFor(() => {
      expect(popup).not.toHaveAttribute("data-starting-style");
      expect(getComputedStyle(popup).opacity).toBe("1");
    });
    await expect(screen.getByRole("status")).toHaveTextContent("該当する候補がありません");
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
    await userEvent.click(canvas.getByRole("button", { name: "請求先の国の候補を開く" }));
    await settle();
  },
};

export const ErrorDark: Story = {
  globals: { theme: "dark" },
  args: { description: "請求書に載る国", error: "請求先の国を選んでください" },
};

export const Required: Story = {
  args: { required: true },
  play: async ({ canvas }) => {
    const input = canvas.getByRole("combobox", { name: "請求先の国" });
    await expect(input).toHaveAttribute("aria-required", "true");
    await expect(canvas.getByText("*")).toHaveAttribute("aria-hidden", "true");
  },
};
