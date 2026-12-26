import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Button } from "../button/Button";
import { Card, CardBody, CardHeader, CardTitle } from "../card/Card";
import { EmptyState } from "./EmptyState";

const Icon = () => (
  <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">
    <circle cx="17" cy="17" r="10" fill="none" stroke="currentColor" strokeWidth="2.5" />
    <path d="M25 25l8 8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
  </svg>
);

const meta: Meta<typeof EmptyState> = {
  component: EmptyState,
  args: { title: "計測タグがありません", description: "最初のタグを作ると、ここに一覧が出ます。" },
  render: (args) => (
    <Card className="ui:max-w-xl">
      <CardHeader>
        <CardTitle>計測タグ</CardTitle>
      </CardHeader>
      <CardBody>
        <EmptyState {...args} />
      </CardBody>
    </Card>
  ),
};
export default meta;
type Story = StoryObj<typeof meta>;

// 見出しと説明だけ
export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText("計測タグがありません")).toBeInTheDocument();
    await expect(canvas.getByText("最初のタグを作ると、ここに一覧が出ます。")).toBeInTheDocument();
  },
};

// アイコンは装飾 (読み上げない)。操作はキーボードで押せる
export const WithIconAndAction: Story = {
  args: { icon: <Icon />, action: <Button onClick={() => {}}>タグを作る</Button> },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.queryByRole("img")).not.toBeInTheDocument();
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "タグを作る" })).toHaveFocus();
  },
};

export const Dark: Story = { ...WithIconAndAction, globals: { theme: "dark" } };
