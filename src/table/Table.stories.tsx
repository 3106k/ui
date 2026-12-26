import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Button } from "../button/Button";
import { hoverStyle } from "../testing/hoverStyle";
import { Table, TableBody, TableCaption, TableCell, TableEmpty, TableHead, TableHeader, TableRow } from "./Table";

const keys = [
  ["本番サーバー", "mk_live_4f9a", "live", "2026-03-12", "2 分前", "有効"],
  ["決済バッチ", "mk_live_b21c", "live", "2026-06-01", "1 時間前", "有効"],
  ["ステージング", "mk_test_77de", "test", "2026-08-20", "昨日", "有効"],
] as const;

const head = (
  <TableHeader>
    <TableRow>
      <TableHead>名前</TableHead>
      <TableHead>prefix</TableHead>
      <TableHead>モード</TableHead>
      <TableHead>作成日</TableHead>
      <TableHead>最終使用</TableHead>
      <TableHead>状態</TableHead>
    </TableRow>
  </TableHeader>
);

const meta: Meta<typeof Table> = { component: Table };
export default meta;
type Story = StoryObj<typeof meta>;

export const ApiKeys: Story = {
  render: (args) => (
    <>
      <p style={{ margin: "0 0 8px", fontSize: 12 }}>3 件中 1–3 件を表示</p>
      <Table {...args}>
        <TableCaption>API キー一覧</TableCaption>
        {head}
        <TableBody>
          {keys.map(([name, prefix, mode, created, used, status]) => (
            <TableRow key={prefix}>
              <TableCell className="ui:font-semibold">{name}</TableCell>
              <TableCell className="ui:font-mono ui:text-caption ui:text-muted">{prefix}…</TableCell>
              <TableCell>{mode}</TableCell>
              <TableCell className="ui:text-muted">{created}</TableCell>
              <TableCell className="ui:text-muted">{used}</TableCell>
              <TableCell>{status}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </>
  ),
  play: async ({ canvas }) => {
    // 外枠は caption を名前にした region で、キーボードで届く
    const region = canvas.getByRole("region", { name: "API キー一覧" });
    await expect(region).toHaveAttribute("tabindex", "0");
    // 見出し行の下線は残り、最後の行だけ消える
    const rows = canvas.getAllByRole("row");
    await expect(getComputedStyle(rows[0]).borderBottomWidth).toBe("1px");
    await expect(getComputedStyle(rows[rows.length - 1]).borderBottomWidth).toBe("0px");
    await expect(canvas.getAllByRole("columnheader")).toHaveLength(6);
    await expect(canvas.getAllByRole("row")).toHaveLength(4);
    await expect(canvas.getByRole("columnheader", { name: "名前" })).toHaveAttribute("scope", "col");
  },
};

export const Empty: Story = {
  render: (args) => (
    <Table {...args}>
      {head}
      <TableBody>
        <TableEmpty
          colSpan={6}
          title="条件に合う API キーはありません"
          description="モードや状態の条件をゆるめてください。"
          action={<Button variant="secondary">条件をクリア</Button>}
        />
      </TableBody>
    </Table>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText("条件に合う API キーはありません")).toBeInTheDocument();
    await expect(canvas.getByRole("cell")).toHaveAttribute("colspan", "6");
  },
};

export const AriaLabel: Story = {
  render: (args) => (
    <Table {...args} aria-label="キー一覧">
      {head}
      <TableBody />
    </Table>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("region", { name: "キー一覧" })).toBeInTheDocument();
  },
};

export const ApiKeysDark: Story = { ...ApiKeys, globals: { theme: "dark" } };
export const EmptyDark: Story = { ...Empty, globals: { theme: "dark" } };

// 本文の行にホバーで地の色が付く (見出し行は元から同じ色なので変わらない)
export const RowHover: Story = {
  render: (args) => (
    <Table {...args} aria-label="API キー">
      {head}
      <TableBody>
        {keys.map(([name, prefix]) => (
          <TableRow key={prefix}>
            <TableCell>{name}</TableCell>
            <TableCell>{prefix}</TableCell>
            <TableCell>live</TableCell>
            <TableCell>2026-03-12</TableCell>
            <TableCell>2 分前</TableCell>
            <TableCell>有効</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  ),
  play: async ({ canvas }) => {
    const rows = canvas.getAllByRole("row");
    const muted = getComputedStyle(rows[0].parentElement as HTMLElement).backgroundColor; // thead は surface-muted
    const row = rows[1];
    await expect(muted).not.toBe("rgba(0, 0, 0, 0)");
    await expect(getComputedStyle(row).backgroundColor).not.toBe(muted);
    await expect(hoverStyle(row, "background-color")).toContain("--ui-color-surface-muted");
  },
};

// 狭い幅で横スクロールしても、最後の列 (操作) は右端に残る。地は不透明で、行のホバーに追従する
const StickyTable = (props: { label: string }) => (
  <div className="ui:w-72">
    <Table aria-label={props.label}>
      <TableHeader>
        <TableRow>
          <TableHead>名前</TableHead>
          <TableHead>prefix</TableHead>
          <TableHead>モード</TableHead>
          <TableHead>作成日</TableHead>
          <TableHead>最終使用</TableHead>
          <TableHead sticky="end">
            <span className="ui:sr-only">操作</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {keys.map(([name, prefix]) => (
          <TableRow key={prefix}>
            <TableCell>{name}</TableCell>
            <TableCell>{prefix}</TableCell>
            <TableCell>live</TableCell>
            <TableCell>2026-03-12</TableCell>
            <TableCell>2 分前</TableCell>
            <TableCell sticky="end">
              <Button variant="secondary" size="sm" aria-label={`${name} の操作`}>
                ⋯
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </div>
);

export const StickyLastColumn: Story = {
  render: () => <StickyTable label="API キー" />,
  play: async ({ canvas }) => {
    const scroller = canvas.getByRole("region", { name: "API キー" });
    await expect(scroller.scrollWidth).toBeGreaterThan(scroller.clientWidth);
    scroller.scrollLeft = scroller.scrollWidth;
    const button = canvas.getByRole("button", { name: "本番サーバー の操作" });
    const cell = button.closest("td") as HTMLElement;
    // 右端までスクロールしても、そうでなくても、セルは外枠の右端に重なる
    scroller.scrollLeft = 0;
    await expect(Math.round(cell.getBoundingClientRect().right)).toBe(
      Math.round(scroller.getBoundingClientRect().right - scroller.clientLeft),
    );
    // 不透明な地 (重なった中身が透けない)。見出し行は surface-muted、本文は surface
    await expect(getComputedStyle(cell).backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
    const th = canvas.getAllByRole("columnheader").at(-1) as HTMLElement;
    await expect(getComputedStyle(th).backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
    await expect(Math.round(th.getBoundingClientRect().right)).toBe(
      Math.round(scroller.getBoundingClientRect().right - scroller.clientLeft),
    );
    // ホバーの地は行と同じ surface-muted
    await expect(hoverStyle(cell, "background-color")).toContain("--ui-color-surface-muted");
    // キーボードでも届く
    button.focus();
    await expect(button).toHaveFocus();
  },
};

export const StickyLastColumnDark: Story = { ...StickyLastColumn, globals: { theme: "dark" } };
