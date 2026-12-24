import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { Avatar } from "./Avatar";

// ヘッダーのユーザー表示。画像が無い・読めないときは頭文字
const meta: Meta<typeof Avatar> = {
  component: Avatar,
  args: { name: "山田 太郎" },
  render: (args) => (
    <div className="ui:flex ui:items-center ui:gap-3 ui:font-sans ui:text-body ui:text-foreground">
      <Avatar {...args} />
      <span>{args.name}</span>
    </div>
  ),
};
export default meta;
type Story = StoryObj<typeof meta>;

// 画像が読めない (到達しない URL) ので頭文字 + 名前が aria-label
export const Initials: Story = {
  args: { src: "http://localhost:1/none.png" },
  play: async ({ canvas }) => {
    const avatar = canvas.getByRole("img", { name: "山田 太郎" });
    await expect(avatar).toHaveTextContent("山太");
  },
};

// 画像が読めるとき: 名前は name のまま (画像の alt は空)、頭文字は出ない
const dot = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
export const WithImage: Story = {
  args: { src: dot },
  play: async ({ canvas }) => {
    await waitFor(() => expect(canvas.queryByText("山太")).not.toBeInTheDocument());
    await expect(canvas.getByRole("img", { name: "山田 太郎" })).toBeInTheDocument();
  },
};

export const Sizes: Story = {
  render: () => (
    <div className="ui:flex ui:items-center ui:gap-3">
      <Avatar name="Ada Lovelace" size="sm" />
      <Avatar name="Ada Lovelace" size="md" />
      <Avatar name="Ada Lovelace" size="lg" />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("img", { name: "Ada Lovelace" })).toHaveLength(3);
    await expect(canvas.getAllByText("AL")).toHaveLength(3);
  },
};

export const Dark: Story = { ...Initials, globals: { theme: "dark" } };
