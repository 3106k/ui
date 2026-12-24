import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge } from "./Badge";

const meta: Meta<typeof Badge> = { component: Badge, args: { children: "有効" } };
export default meta;
type Story = StoryObj<typeof meta>;

const all = (
  <div style={{ display: "flex", gap: 10 }}>
    <Badge tone="success">有効</Badge>
    <Badge tone="warning">期限まもなく</Badge>
    <Badge tone="danger">失効</Badge>
    <Badge tone="info">お知らせ</Badge>
    <Badge tone="neutral">下書き</Badge>
  </div>
);

export const Success: Story = { args: { tone: "success" } };
export const Tones: Story = { render: () => all };
export const TonesDark: Story = { globals: { theme: "dark" }, render: () => all };
