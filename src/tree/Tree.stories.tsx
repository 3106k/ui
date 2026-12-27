import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useState } from "react";
import { expect, screen, waitFor } from "storybook/test";
import { MenuItem } from "../menu/Menu";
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

// フォルダーを選べる (ダイアログの移動先など)。開閉は矢印のボタンと ← →
function SelectableDemo() {
  const [sel, setSel] = useState("取り込み");
  return (
    <div className="ui:w-64">
      <Tree aria-label="移動先">
        {["取り込み", "変換"].map((name) => (
          <TreeGroup
            key={name}
            label={name}
            count={2}
            icon={<Folder />}
            current={sel === name}
            onSelect={(...args: unknown[]) => args.length === 0 && setSel(name)}
          >
            <TreeItem href="#a">a</TreeItem>
          </TreeGroup>
        ))}
      </Tree>
      <p>選択: {sel}</p>
    </div>
  );
}

export const SelectableGroup: Story = {
  render: () => <SelectableDemo />,
  play: async ({ canvas, userEvent }) => {
    const first = canvas.getByRole("treeitem", { name: "取り込み 2" });
    const second = canvas.getByRole("treeitem", { name: "変換 2" });
    await expect(first).toHaveAttribute("aria-current", "page");
    await expect(getComputedStyle(first).color).not.toBe(getComputedStyle(second).color);
    await expect(second).not.toHaveAttribute("aria-current");
    // 名前を押すと選び、閉じていれば開く (支援技術からも子へ届く)。開いていれば閉じない
    await userEvent.click(second);
    await expect(canvas.getByText("選択: 変換")).toBeInTheDocument();
    await expect(second).toHaveAttribute("aria-current", "page");
    await expect(second).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(second);
    await expect(second).toHaveAttribute("aria-expanded", "true");
    // 左の矢印のボタンで閉じる (選択は変わらない)
    await userEvent.click(second.parentElement?.querySelector("[data-tree-toggle]") as HTMLElement);
    await expect(second).toHaveAttribute("aria-expanded", "false");
    await expect(canvas.getByText("選択: 変換")).toBeInTheDocument();
    // キーボード: → ← で開閉、Enter で選ぶ (閉じていれば開く)
    first.focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(first).toHaveAttribute("aria-expanded", "true");
    await userEvent.keyboard("{ArrowLeft}");
    await expect(first).toHaveAttribute("aria-expanded", "false");
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByText("選択: 取り込み")).toBeInTheDocument();
    await expect(first).toHaveAttribute("aria-expanded", "true");
  },
};

export const SelectableGroupDark: Story = { ...SelectableGroup, globals: { theme: "dark" } };

export const EndSlot: Story = {
  render: () => (
    <div className="ui:w-64">
      <Tree aria-label="一覧">
        <TreeGroup label="取り込み" count={2} defaultOpen>
          <TreeItem href="#orders" endSlot="1,204行">
            orders
          </TreeItem>
        </TreeGroup>
      </Tree>
    </div>
  ),
  play: async ({ canvas }) => {
    const item = canvas.getByRole("treeitem", { name: "orders 1,204行" });
    await expect(
      item.getBoundingClientRect().right - canvas.getByText("1,204行").getBoundingClientRect().right,
    ).toBeLessThan(12);
  },
};

function ActionsDemo({ onPick }: { onPick: (s: string) => void }) {
  return (
    <div className="ui:w-64">
      <Tree aria-label="一覧">
        <TreeGroup
          label="取り込み"
          count={2}
          defaultOpen
          actions={
            <>
              <MenuItem onClick={() => onPick("名前の変更")}>名前の変更</MenuItem>
              <MenuItem tone="danger" onClick={() => onPick("削除")}>
                削除
              </MenuItem>
            </>
          }
        >
          <TreeItem
            href="#orders"
            endSlot="1,204行"
            actions={<MenuItem onClick={() => onPick("セルに入れる")}>セルに入れる</MenuItem>}
          >
            orders
          </TreeItem>
          <TreeItem href="#users">users</TreeItem>
        </TreeGroup>
      </Tree>
    </div>
  );
}

export const Actions: Story = {
  render: () => {
    const [picked, setPicked] = useState("-");
    return (
      <>
        <ActionsDemo onPick={setPicked} />
        <p>実行: {picked}</p>
      </>
    );
  },
  play: async ({ canvas, userEvent }) => {
    // ボタンはマウス用: Tab 対象外で、読み上げからも外れる (tree の直下にボタンは置けない)
    await expect(canvas.queryByRole("button", { name: "取り込みの操作" })).toBeNull();
    await userEvent.tab();
    const group = canvas.getByRole("treeitem", { name: "取り込み 2" });
    await expect(group).toHaveFocus();
    await expect(group).toHaveAttribute("aria-haspopup", "menu");
    await expect(group).toHaveAttribute("aria-keyshortcuts", "Shift+F10");
    await userEvent.tab();
    await expect(group).not.toHaveFocus();
    await expect(canvas.getByRole("treeitem", { name: "orders 1,204行" })).not.toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(group).toHaveFocus();
    // Shift + F10 でメニュー。Esc で閉じると項目へ戻る
    await userEvent.keyboard("{Shift>}{F10}{/Shift}");
    const menu = await screen.findByRole("menu");
    await waitFor(() => expect(menu).toContainElement(document.activeElement as HTMLElement));
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    await waitFor(() => expect(group).toHaveFocus());
    // ContextMenu キーでも開き、↓ Enter で実行する。実行後も項目へ戻る
    await userEvent.keyboard("{ContextMenu}");
    await screen.findByRole("menu");
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await waitFor(() => expect(canvas.getByText("実行: 削除")).toBeInTheDocument());
    await waitFor(() => expect(group).toHaveFocus());
    // 項目の操作はマウスでも開ける (行の右端のボタン)
    const orders = canvas.getByRole("treeitem", { name: "orders 1,204行" });
    const button = orders.parentElement?.querySelector("[data-tree-actions]") as HTMLElement;
    await userEvent.click(button);
    await userEvent.click(await screen.findByRole("menuitem", { name: "セルに入れる" }));
    await waitFor(() => expect(canvas.getByText("実行: セルに入れる")).toBeInTheDocument());
    // actions の無い項目では Shift + F10 は何もしない
    canvas.getByRole("treeitem", { name: "users" }).focus();
    await userEvent.keyboard("{ContextMenu}");
    await expect(screen.queryByRole("menu")).toBeNull();
  },
};

export const ActionsDark: Story = { ...Actions, globals: { theme: "dark" } };

// 項目の操作が入力欄へフォーカスを移したら、メニューを閉じても奪い返さない
export const ActionsKeepsFocus: Story = {
  render: () => (
    <div className="ui:w-64">
      <Tree aria-label="一覧">
        <TreeItem
          href="#a"
          actions={
            <MenuItem onClick={() => setTimeout(() => document.getElementById("rename")?.focus(), 0)}>
              名前の変更
            </MenuItem>
          }
        >
          a
        </TreeItem>
      </Tree>
      <input id="rename" aria-label="新しい名前" />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await userEvent.keyboard("{ContextMenu}");
    await screen.findByRole("menu");
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(canvas.getByLabelText("新しい名前")).toHaveFocus());
    await new Promise((r) => setTimeout(r, 200));
    await expect(canvas.getByLabelText("新しい名前")).toHaveFocus();
  },
};
