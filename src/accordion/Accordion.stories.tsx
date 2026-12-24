import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { Accordion, AccordionItem } from "./Accordion";

// よくある質問
const meta: Meta<typeof Accordion> = {
  component: Accordion,
  render: (args) => (
    <div className="ui:max-w-xl">
      <Accordion {...args}>
        <AccordionItem value="plan" title="プランはいつでも変更できますか？">
          はい。設定の「請求」からいつでも変更でき、差額は日割りで精算されます。
        </AccordionItem>
        <AccordionItem value="export" title="データをエクスポートできますか？">
          CSV と JSON で書き出せます。大きなデータは完了後にメールでお知らせします。
        </AccordionItem>
        <AccordionItem value="cancel" title="解約するとデータはどうなりますか？">
          解約から 30 日間は保管し、その後に削除します。
        </AccordionItem>
      </Accordion>
    </div>
  ),
};
export default meta;
type Story = StoryObj<typeof meta>;

const trigger = (canvas: { getByRole: (r: "button", o: { name: string }) => HTMLElement }, name: string) =>
  canvas.getByRole("button", { name });

// 開く: パネル本体 (role="region") の starting-style が外れ、高さが 0 でなくなるまで待つ。a11y 検査は play の後に走る
async function openSettled(content: HTMLElement) {
  const panel = content.closest('[role="region"]') as HTMLElement;
  await waitFor(() => {
    expect(panel).not.toHaveAttribute("data-starting-style");
    expect(getComputedStyle(panel).height).not.toBe("0px");
  });
}

// 既定は同時に 1 つだけ開く。開いた状態のまま終える
export const Faq: Story = {
  args: { defaultValue: ["plan"] },
  play: async ({ canvas, userEvent }) => {
    const plan = trigger(canvas, "プランはいつでも変更できますか？");
    const exp = trigger(canvas, "データをエクスポートできますか？");
    await expect(plan).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(exp);
    await waitFor(() => expect(plan).toHaveAttribute("aria-expanded", "false"));
    await expect(exp).toHaveAttribute("aria-expanded", "true");
    await openSettled(await canvas.findByText(/CSV と JSON/));
    // 閉じる側: 閉じたパネルは終了トランジションのあと DOM から外れる
    await waitFor(() => expect(canvas.queryByText(/日割りで精算/)).not.toBeInTheDocument());
  },
};

export const Multiple: Story = {
  args: { multiple: true, defaultValue: ["plan"] },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(trigger(canvas, "解約するとデータはどうなりますか？"));
    await expect(trigger(canvas, "プランはいつでも変更できますか？")).toHaveAttribute("aria-expanded", "true");
    await expect(trigger(canvas, "解約するとデータはどうなりますか？")).toHaveAttribute("aria-expanded", "true");
    await openSettled(await canvas.findByText(/30 日間/));
  },
};

// 見出しのレベルは headingLevel。既定は h3
export const HeadingLevel: Story = {
  render: () => (
    <Accordion defaultValue={["a"]}>
      <AccordionItem value="a" title="詳細" headingLevel={4}>
        内容
      </AccordionItem>
    </Accordion>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { level: 4, name: "詳細" })).toBeInTheDocument();
    await openSettled(await canvas.findByText("内容"));
  },
};

// Tab でボタン間を移動し、Enter で開く (矢印キーでの移動は Base UI の Accordion に無い)
export const Keyboard: Story = {
  play: async ({ canvas, userEvent }) => {
    const plan = trigger(canvas, "プランはいつでも変更できますか？");
    const exp = trigger(canvas, "データをエクスポートできますか？");
    plan.focus();
    await userEvent.tab();
    await waitFor(() => expect(exp).toHaveFocus());
    await userEvent.keyboard("{Enter}");
    await expect(exp).toHaveAttribute("aria-expanded", "true");
    await openSettled(await canvas.findByText(/CSV と JSON/));
  },
};

export const Dark: Story = {
  ...Faq,
  globals: { theme: "dark" },
};
