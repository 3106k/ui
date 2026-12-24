import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, screen, waitFor } from "storybook/test";
import { TextField } from "../field/TextField";
import { Select } from "./Select";

const modes = [
  { value: "all", label: "すべて" },
  { value: "test", label: "test" },
  { value: "live", label: "live" },
];

const meta: Meta<typeof Select> = {
  component: Select,
  args: { label: "モード", options: modes, defaultValue: "all", onValueChange: fn() },
};
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const trigger = canvas.getByRole("combobox", { name: "モード" });
    await expect(trigger).toHaveTextContent("すべて");
    await userEvent.click(trigger);
    await userEvent.click(await screen.findByRole("option", { name: "live" }));
    await waitFor(() => expect(trigger).toHaveTextContent("live"));
    await expect(args.onValueChange).toHaveBeenCalledWith("live", expect.anything());
  },
};

// 開いても <style> が差し込まれない (style-src 'self' の CSP で拒否されない)。同じ CSS は styles.css 側にある
export const NoInjectedStyle: Story = {
  play: async ({ canvas, userEvent }) => {
    const before = document.querySelectorAll("style").length;
    await userEvent.click(canvas.getByRole("combobox", { name: "モード" }));
    await screen.findByRole("listbox");
    // 開く前後で <style> が増えない (React 19 が head に hoist する <style> も数える)
    await expect(document.querySelectorAll("style").length).toBe(before);
    // Base UI の <style> (href・precedence が base-ui…)。CSPProvider を外すと、これで落ちることを確かめてある
    await expect(document.querySelectorAll("style[href^='base-ui'], style[data-precedence^='base-ui']").length).toBe(0);
  },
};

// ポップアップの幅がトリガーと同じ (content-box だと padding・border 分だけ広くなる)
export const PopupMatchesTrigger: Story = {
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("combobox", { name: "モード" });
    await userEvent.click(trigger);
    const popup = (await screen.findByRole("listbox")).parentElement as HTMLElement;
    await expect(popup.getBoundingClientRect().width).toBe(trigger.getBoundingClientRect().width);
  },
};

export const Keyboard: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const trigger = canvas.getByRole("combobox", { name: "モード" });
    await userEvent.tab();
    await expect(trigger).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    await screen.findByRole("listbox");
    await userEvent.keyboard("{ArrowDown}");
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull());
    await expect(args.onValueChange).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(trigger).toHaveFocus());
    // Enter でも開き、Escape で選ばずに閉じてフォーカスが戻る
    await userEvent.keyboard("{Enter}");
    await screen.findByRole("listbox");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull());
    await expect(args.onValueChange).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

// 開いた状態のまま終える (a11y 検査が開いたポップアップに当たる)
export const Open: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("combobox", { name: "モード" }));
    const popup = await screen.findByRole("listbox");
    await waitFor(() => expect(getComputedStyle(popup).opacity).toBe("1"));
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ args, canvas, userEvent }) => {
    const trigger = canvas.getByRole("combobox", { name: "モード" });
    await userEvent.click(trigger);
    await expect(screen.queryByRole("listbox")).toBeNull();
    await expect(args.onValueChange).not.toHaveBeenCalled();
  },
};

export const Placeholder: Story = { args: { defaultValue: null, placeholder: "選択してください" } };

export const WithError: Story = {
  args: { label: "状態", defaultValue: null, placeholder: "選択してください", error: "状態を選択してください" },
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("combobox", { name: "状態" });
    await expect(trigger).toHaveAttribute("aria-invalid", "true");
    await expect(trigger).toHaveAccessibleDescription("状態を選択してください");
  },
};

// API キー一覧の絞り込みフォーム
export const KeyFilter: Story = {
  render: () => (
    <form aria-label="API キーの絞り込み" style={{ display: "flex", gap: 12, alignItems: "flex-end" }}>
      <TextField label="キーワード" placeholder="名前または prefix" />
      <Select label="モード" options={modes} defaultValue="all" />
      <Select
        label="状態"
        defaultValue="active"
        options={[
          { value: "active", label: "有効のみ" },
          { value: "all", label: "すべて" },
          { value: "revoked", label: "失効済み" },
        ]}
      />
    </form>
  ),
};

export const OpenDark: Story = {
  globals: { theme: "dark" },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("combobox", { name: "モード" }));
    const popup = await screen.findByRole("listbox");
    await waitFor(() => expect(getComputedStyle(popup).opacity).toBe("1"));
  },
};
