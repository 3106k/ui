import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Badge } from "../badge/Badge";
import { Button } from "../button/Button";
import { Card, CardBody, CardFooter, CardHeader, CardTitle } from "./Card";

const meta: Meta<typeof Card> = { component: Card };
export default meta;
type Story = StoryObj<typeof meta>;

const usage = (
  <>
    <CardHeader>
      <CardTitle>今月のリクエスト</CardTitle>
      <Badge tone="info">live</Badge>
    </CardHeader>
    <CardBody>
      <p className="ui:m-0 ui:text-heading ui:font-semibold">1,284,302</p>
      <div className="ui:mt-2 ui:h-1.5 ui:overflow-hidden ui:rounded-full ui:bg-surface-muted">
        <div className="ui:h-full ui:w-[64%] ui:bg-primary" />
      </div>
      <p className="ui:m-0 ui:mt-1 ui:text-caption ui:text-muted">上限 2,000,000 の 64%</p>
    </CardBody>
  </>
);

const billing = (
  <>
    <CardHeader>
      {/* biome-ignore lint/a11y/useHeadingContent: 中身は CardTitle の children が入る */}
      <CardTitle render={<h2 />}>今月の請求見込み</CardTitle>
    </CardHeader>
    <CardBody>
      <p className="ui:m-0 ui:text-heading ui:font-semibold">¥18,420</p>
      <p className="ui:m-0 ui:mt-1 ui:text-caption ui:text-muted">締め日 12 月 31 日</p>
    </CardBody>
    <CardFooter>
      <Button variant="secondary">請求の詳細</Button>
    </CardFooter>
  </>
);

export const Usage: Story = {
  render: (args) => <Card {...args}>{usage}</Card>,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { level: 3, name: "今月のリクエスト" })).toBeInTheDocument();
    await expect(canvas.getByText("1,284,302")).toBeInTheDocument();
  },
};

export const Billing: Story = {
  render: (args) => <Card {...args}>{billing}</Card>,
  play: async ({ canvas }) => {
    // render で見出しレベルを変えられる
    await expect(canvas.getByRole("heading", { level: 2, name: "今月の請求見込み" })).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "請求の詳細" })).toBeInTheDocument();
  },
};

const both = (args: object) => (
  <div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))" }}>
    <Card {...args}>{usage}</Card>
    <Card {...args}>{billing}</Card>
  </div>
);
export const UsageAndBilling: Story = { render: both };
export const UsageAndBillingDark: Story = { render: both, globals: { theme: "dark" } };
