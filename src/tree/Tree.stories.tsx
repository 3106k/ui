import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useState } from "react";
import { expect, waitFor } from "storybook/test";
import { Tree, TreeGroup, TreeItem } from "./Tree";

const Folder = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
  </svg>
);
const Table = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2V9M9 21H5a2 2 0 0 1-2-2V9m0 0h18" />
  </svg>
);

// micro-dp のデータセット詳細の左のツリー
const meta: Meta<typeof Tree> = {
  component: Tree,
  args: { "aria-label": "データセットの一覧" },
  render: (args) => (
    <div className="ui:w-64">
      <Tree {...args}>
        <TreeGroup label="取り込み" count={3} icon={<Folder />} defaultOpen>
          <TreeItem href="#customers" icon={<Table />}>
            customers
          </TreeItem>
          <TreeItem href="#orders" icon={<Table />} current>
            orders
          </TreeItem>
          <TreeItem href="#products" icon={<Table />}>
            products
          </TreeItem>
        </TreeGroup>
        <TreeGroup label="変換" count={1} icon={<Folder />}>
          <TreeItem href="#daily" icon={<Table />}>
            daily_sales
          </TreeItem>
        </TreeGroup>
        <TreeGroup label="Parquet" count={1} icon={<Folder />}>
          <TreeItem onClick={() => {}} icon={<Table />}>
            legacy_2025
          </TreeItem>
        </TreeGroup>
      </Tree>
    </div>
  ),
};
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("tree", { name: "データセットの一覧" })).toBeInTheDocument();
    const folder = canvas.getByRole("treeitem", { name: "取り込み 3" });
    await expect(folder).toHaveAttribute("aria-expanded", "true");
    await expect(canvas.getByRole("treeitem", { name: "orders" })).toHaveAttribute("aria-current", "page");
    await expect(canvas.getByRole("treeitem", { name: "変換 1" })).toHaveAttribute("aria-expanded", "false");
    // 閉じたフォルダーの子は出ない
    await expect(canvas.queryByRole("treeitem", { name: "daily_sales" })).toBeNull();
    // 件数は右端
    const row = folder.getBoundingClientRect();
    await expect(canvas.getByText("3").getBoundingClientRect().right).toBeGreaterThan(row.right - 16);
  },
};

export const Dark: Story = { ...Default, globals: { theme: "dark" } };

export const Keyboard: Story = {
  play: async ({ canvas, userEvent }) => {
    const items = () => canvas.getAllByRole("treeitem");
    // Tab で入れるのは先頭の 1 つだけ
    await userEvent.tab();
    const first = canvas.getByRole("treeitem", { name: "取り込み 3" });
    await expect(first).toHaveFocus();
    await expect(items().filter((el) => el.tabIndex === 0)).toEqual([first]);
    // ↓ ↑
    await userEvent.keyboard("{ArrowDown}");
    await expect(canvas.getByRole("treeitem", { name: "customers" })).toHaveFocus();
    await userEvent.keyboard("{ArrowUp}");
    await expect(first).toHaveFocus();
    // ← で閉じる / → で開く / 開いていれば → で子へ
    await userEvent.keyboard("{ArrowLeft}");
    await expect(first).toHaveAttribute("aria-expanded", "false");
    await expect(canvas.queryByRole("treeitem", { name: "customers" })).toBeNull();
    await userEvent.keyboard("{ArrowRight}");
    await expect(first).toHaveAttribute("aria-expanded", "true");
    await userEvent.keyboard("{ArrowRight}");
    await expect(canvas.getByRole("treeitem", { name: "customers" })).toHaveFocus();
    // 子で ← は親へ
    await userEvent.keyboard("{ArrowLeft}");
    await expect(first).toHaveFocus();
    // End / Home
    await userEvent.keyboard("{End}");
    await expect(canvas.getByRole("treeitem", { name: "Parquet 1" })).toHaveFocus();
    await userEvent.keyboard("{Home}");
    await expect(first).toHaveFocus();
    // Enter / Space で開閉
    await userEvent.keyboard("{Enter}");
    await expect(first).toHaveAttribute("aria-expanded", "false");
    await userEvent.keyboard(" ");
    await expect(first).toHaveAttribute("aria-expanded", "true");
    // フォーカスのある項目が次の Tab の入口になる
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    await expect(canvas.getByRole("treeitem", { name: "orders" })).toHaveAttribute("tabindex", "0");
    await expect(first).toHaveAttribute("tabindex", "-1");
  },
};

export const SelectItem: Story = {
  render: () => {
    const [picked, setPicked] = useState("-");
    return (
      <div className="ui:w-64">
        <Tree aria-label="一覧">
          <TreeGroup label="取り込み" defaultOpen>
            <TreeItem onClick={() => setPicked("customers")}>customers</TreeItem>
          </TreeGroup>
        </Tree>
        <p>選択: {picked}</p>
      </div>
    );
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await expect(canvas.getByText("選択: customers")).toBeInTheDocument();
    await userEvent.keyboard("{ArrowUp}{ArrowLeft}");
    await userEvent.keyboard("{ArrowDown}");
    await expect(canvas.queryByRole("treeitem", { name: "customers" })).toBeNull();
  },
};

export const Controlled: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <Tree aria-label="一覧">
        <TreeGroup label="変換" open={open} onOpenChange={setOpen}>
          <TreeItem href="#a">a</TreeItem>
        </TreeGroup>
      </Tree>
    );
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("treeitem", { name: "変換" }));
    await expect(canvas.getByRole("treeitem", { name: "a" })).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("treeitem", { name: "変換" }));
    await expect(canvas.queryByRole("treeitem", { name: "a" })).toBeNull();
  },
};

// Tree は再描画されず、子コンポーネントだけが後から項目を出す
function LateItems() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 50);
    return () => clearTimeout(t);
  }, []);
  return ready ? <TreeItem href="#late">late</TreeItem> : null;
}

export const LateChildren: Story = {
  render: () => (
    <Tree aria-label="一覧">
      <LateItems />
    </Tree>
  ),
  play: async ({ canvas, userEvent }) => {
    const item = await canvas.findByRole("treeitem", { name: "late" });
    await waitFor(() => expect(item).toHaveAttribute("tabindex", "0"));
    await userEvent.tab();
    await expect(item).toHaveFocus();
  },
};

// 開いていても子が無いフォルダーの → は、次のフォルダーへ飛ばない
export const EmptyOpenGroup: Story = {
  render: () => (
    <Tree aria-label="一覧">
      <TreeGroup label="空" defaultOpen>
        {null}
      </TreeGroup>
      <TreeGroup label="次">
        <TreeItem href="#x">x</TreeItem>
      </TreeGroup>
    </Tree>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const first = canvas.getByRole("treeitem", { name: "空" });
    await expect(first).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(first).toHaveFocus();
  },
};
