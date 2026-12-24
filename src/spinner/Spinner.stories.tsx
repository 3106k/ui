import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Card, CardBody, CardHeader } from "../card/Card";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "../table/Table";
import { Skeleton, Spinner } from "./Spinner";

const meta: Meta<typeof Spinner> = { component: Spinner };
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div className="ui:flex ui:items-center ui:gap-2 ui:text-body ui:text-muted">
      <Spinner {...args} />
      API キーを読み込んでいます
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent("読み込み中");
  },
};

// 利用側の role / aria で上書きできる
export const RoleOverride: Story = {
  args: { role: "progressbar", "aria-label": "アップロード", label: "送信中" },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("status")).toBeNull();
    await expect(canvas.getByRole("progressbar", { name: "アップロード" })).toBeInTheDocument();
  },
};

// role={undefined} でも status のまま。外したいときは role="none" などを渡す
export const RoleUndefined: Story = {
  args: { role: undefined },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toBeInTheDocument();
  },
};

export const CustomLabel: Story = {
  args: { label: "請求を計算中" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent("請求を計算中");
  },
};

// 読み込み中の表。Skeleton は読み上げ対象外で、領域の aria-busy と Spinner で知らせる
export const LoadingTable: Story = {
  render: () => (
    <Table aria-label="API キー一覧" aria-busy="true">
      <TableCaption>
        <Spinner /> API キーを読み込んでいます
      </TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>名前</TableHead>
          <TableHead>prefix</TableHead>
          <TableHead>状態</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {[0, 1, 2].map((i) => (
          <TableRow key={i}>
            <TableCell>
              <Skeleton className="ui:h-4 ui:w-32" />
            </TableCell>
            <TableCell>
              <Skeleton className="ui:h-4 ui:w-24" />
            </TableCell>
            <TableCell>
              <Skeleton className="ui:h-4 ui:w-14" />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent("読み込み中");
    const bars = document.querySelectorAll('[aria-hidden="true"].ui\\:animate-pulse');
    await expect(bars).toHaveLength(9);
  },
};

export const LoadingCard: Story = {
  render: () => (
    <Card aria-busy="true">
      <CardHeader>
        <Skeleton className="ui:h-4 ui:w-32" />
      </CardHeader>
      <CardBody>
        <Skeleton className="ui:h-6 ui:w-40" />
        <Skeleton className="ui:mt-3 ui:h-1.5 ui:w-full" />
      </CardBody>
    </Card>
  ),
};

export const DefaultDark: Story = { ...Default, globals: { theme: "dark" } };
export const LoadingTableDark: Story = { ...LoadingTable, globals: { theme: "dark" } };
export const LoadingCardDark: Story = { ...LoadingCard, globals: { theme: "dark" } };
