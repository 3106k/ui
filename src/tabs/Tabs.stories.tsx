import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { Tabs, TabsList, TabsPanel, TabsTab } from "./Tabs";

// 使用量と請求を切り替えるタブ
const meta: Meta<typeof Tabs> = {
  component: Tabs,
  args: { defaultValue: "usage" },
  render: (args) => (
    <Tabs {...args}>
      <TabsList aria-label="使用量と請求">
        <TabsTab value="usage">使用量</TabsTab>
        <TabsTab value="billing">請求</TabsTab>
        <TabsTab value="limits" disabled>
          上限
        </TabsTab>
      </TabsList>
      <TabsPanel value="usage">今月のリクエストは 1,284,302 件です。</TabsPanel>
      <TabsPanel value="billing">今月の請求見込みは ¥18,420 です。</TabsPanel>
      <TabsPanel value="limits">上限の設定</TabsPanel>
    </Tabs>
  ),
};
export default meta;
type Story = StoryObj<typeof meta>;

export const UsageAndBilling: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("tab", { name: "使用量" })).toHaveAttribute("aria-selected", "true");
    await expect(canvas.getByRole("tabpanel", { name: "使用量" })).toHaveTextContent("1,284,302");
  },
};

// 左右キーでタブ間のフォーカスが動き (無効のタブにもフォーカスは移るが、選べない)、Enter で切り替わる
export const KeyboardNavigation: Story = {
  play: async ({ canvas, userEvent }) => {
    const usage = canvas.getByRole("tab", { name: "使用量" });
    const billing = canvas.getByRole("tab", { name: "請求" });
    usage.focus();
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() => expect(billing).toHaveFocus());
    await userEvent.keyboard("{Enter}");
    await expect(billing).toHaveAttribute("aria-selected", "true");
    await expect(canvas.getByRole("tabpanel", { name: "請求" })).toHaveTextContent("¥18,420");
    await userEvent.keyboard("{ArrowLeft}");
    await waitFor(() => expect(usage).toHaveFocus());
    // 無効のタブにフォーカスが移っても、Enter で選択は変わらない
    const limits = canvas.getByRole("tab", { name: "上限" });
    limits.focus();
    await userEvent.keyboard("{Enter}");
    await expect(limits).toHaveAttribute("aria-selected", "false");
    await expect(billing).toHaveAttribute("aria-selected", "true");
  },
};

export const Dark: Story = {
  globals: { theme: "dark" },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("tab", { name: "請求" }));
    await expect(canvas.getByRole("tab", { name: "請求" })).toHaveAttribute("aria-selected", "true");
  },
};
