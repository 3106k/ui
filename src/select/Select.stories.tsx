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

// 開いても <style> が差し込まれない (style-src 'self' の CSP で拒否されない)。止めた <style> は alignItemWithTrigger・スクロール矢印用で、この Select はどちらも使わないので不要
export const NoInjectedStyle: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("combobox", { name: "モード" }));
    await screen.findByRole("listbox");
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

// 見出しを見た目だけ隠す (読み上げには残る)。表の中で使う
export const HiddenLabel: Story = {
  args: { label: "田中さんの役割", hideLabel: true },
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("combobox", { name: "田中さんの役割" });
    const label = canvas.getByText("田中さんの役割");
    // 1px の sr-only。画面には出ない
    await expect(label.getBoundingClientRect().width).toBeLessThanOrEqual(1);
    await expect(trigger).toBeVisible();
    await expect(trigger.getBoundingClientRect().height).toBeGreaterThan(0);
  },
};

// size="sm": 高さが小さい (既定は 32px)
export const Small: Story = {
  render: (args) => (
    <div className="ui:flex ui:max-w-xs ui:flex-col ui:gap-3">
      <Select {...args} label="標準" />
      <Select {...args} label="小" size="sm" hideLabel />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const md = canvas.getByRole("combobox", { name: "標準" });
    const sm = canvas.getByRole("combobox", { name: "小" });
    await expect(md.getBoundingClientRect().height).toBe(32);
    await expect(sm.getBoundingClientRect().height).toBe(24);
    // 小さくても開いて選べる
    await userEvent.click(sm);
    await userEvent.click(await screen.findByRole("option", { name: "live" }));
    await waitFor(() => expect(sm).toHaveTextContent("live"));
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull());
  },
};

export const SmallDark: Story = { ...Small, globals: { theme: "dark" } };

export const Required: Story = {
  args: { required: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("combobox", { name: "モード" })).toHaveAttribute("aria-required", "true");
    await expect(canvas.getByText("*")).toHaveAttribute("aria-hidden", "true");
  },
};

// ポップアップはフォーカスリング (4px) より外に出る: トリガーと重ならない
export const GapFromTrigger: Story = {
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("combobox", { name: "モード" });
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    const popup = (await screen.findByRole("listbox")).parentElement as HTMLElement;
    await waitFor(() => expect(getComputedStyle(popup).opacity).toBe("1"));
    const t = trigger.getBoundingClientRect();
    const p = popup.getBoundingClientRect();
    await expect(p.top >= t.bottom ? p.top - t.bottom : t.top - p.bottom).toBeGreaterThanOrEqual(8);
  },
};
