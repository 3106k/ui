import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, waitFor } from "storybook/test";
import { Button } from "../button/Button";
import { Tooltip } from "./Tooltip";

// アイコンだけのボタンの説明
const meta: Meta<typeof Tooltip> = {
  component: Tooltip,
  args: {
    content: "キーをコピー",
    trigger: (
      <Button variant="secondary" aria-label="キーをコピー" className="ui:w-8 ui:px-0">
        <svg
          width="14"
          height="14"
          viewBox="0 0 14 14"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
        >
          <rect x="4.5" y="4.5" width="7.5" height="7.5" rx="1.5" />
          <path d="M9.5 4.5V3A1.5 1.5 0 0 0 8 1.5H3A1.5 1.5 0 0 0 1.5 3v5A1.5 1.5 0 0 0 3 9.5h1.5" />
        </svg>
      </Button>
    ),
  },
  decorators: [
    (Story) => (
      <div className="ui:p-12">
        <Story />
      </div>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof meta>;

type Ctx = Parameters<NonNullable<Story["play"]>>[0];

// キーボードのフォーカスで出し、トランジションが終わるまで待つ
async function showAndSettle({ canvas, userEvent }: Pick<Ctx, "canvas" | "userEvent">) {
  await userEvent.tab();
  const trigger = canvas.getByRole("button", { name: "キーをコピー" });
  await waitFor(() => expect(trigger).toHaveFocus());
  const tip = await screen.findByText("キーをコピー");
  await waitFor(() => {
    expect(tip).not.toHaveAttribute("data-starting-style");
    expect(getComputedStyle(tip).opacity).toBe("1");
  });
  return { trigger, tip };
}

export const OnFocus: Story = {
  play: async (ctx) => {
    const { tip } = await showAndSettle(ctx);
    await expect(tip).toHaveTextContent("キーをコピー");
  },
};

export const OnHover: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole("button", { name: "キーをコピー" }));
    await expect(await screen.findByText("キーをコピー")).toHaveTextContent("キーをコピー");
    await userEvent.unhover(canvas.getByRole("button", { name: "キーをコピー" }));
    await waitFor(() => expect(screen.queryByText("キーをコピー")).toBeNull());
  },
};

export const CloseWithEscape: Story = {
  play: async (ctx) => {
    const { trigger } = await showAndSettle(ctx);
    await ctx.userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByText("キーをコピー")).toBeNull());
    await expect(trigger).toHaveFocus();
  },
};

export const Dark: Story = {
  globals: { theme: "dark" },
  play: async (ctx) => {
    await showAndSettle(ctx);
  },
};
