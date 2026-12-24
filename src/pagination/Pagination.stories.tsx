import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect } from "storybook/test";
import { Pagination, PaginationItem } from "./Pagination";

const meta: Meta<typeof Pagination> = { component: Pagination };
export default meta;
type Story = StoryObj<typeof meta>;

const pages = [1, 2, 3, 4, 5];

// API キー一覧の下のページ送り。ボタンで動かす形 (onClick)
function Controlled({ start = 2 }: { start?: number }): React.JSX.Element {
  const [page, setPage] = useState(start);
  return (
    <div>
      <p className="ui:mb-2 ui:text-caption ui:text-muted">
        50 件中 {(page - 1) * 10 + 1}–{page * 10} 件を表示
      </p>
      <Pagination>
        <PaginationItem disabled={page === 1} onClick={() => setPage(page - 1)}>
          前へ
        </PaginationItem>
        {pages.map((p) => (
          <PaginationItem key={p} current={p === page} aria-label={`${p} ページ`} onClick={() => setPage(p)}>
            {p}
          </PaginationItem>
        ))}
        <PaginationItem disabled={page === pages.length} onClick={() => setPage(page + 1)}>
          次へ
        </PaginationItem>
      </Pagination>
    </div>
  );
}

export const Buttons: Story = {
  render: () => <Controlled />,
  play: async ({ canvas, userEvent }) => {
    const nav = canvas.getByRole("navigation", { name: "ページ送り" });
    await expect(nav).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "2 ページ" })).toHaveAttribute("aria-current", "page");
    await userEvent.click(canvas.getByRole("button", { name: "次へ" }));
    await expect(canvas.getByRole("button", { name: "3 ページ" })).toHaveAttribute("aria-current", "page");
    await expect(canvas.getByRole("button", { name: "2 ページ" })).not.toHaveAttribute("aria-current");
    await userEvent.click(canvas.getByRole("button", { name: "5 ページ" }));
    // 末尾の「次へ」は押せない
    await expect(canvas.queryByRole("button", { name: "次へ" })).toBeNull();
    await expect(canvas.getByText("次へ")).toHaveAttribute("aria-disabled", "true");
  },
};

// ルーターの Link 相当 (a) に差し替える。href を渡してもよい
export const Links: Story = {
  render: () => (
    <Pagination label="API キーのページ送り">
      <PaginationItem disabled>前へ</PaginationItem>
      {pages.map((p) => (
        <PaginationItem
          key={p}
          current={p === 1}
          aria-label={`${p} ページ`}
          render={<a href={`#/keys?page=${p}`} data-router-link />}
        >
          {p}
        </PaginationItem>
      ))}
      <PaginationItem render={<a href="#/keys?page=2" data-router-link />}>次へ</PaginationItem>
    </Pagination>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("navigation", { name: "API キーのページ送り" })).toBeInTheDocument();
    const second = canvas.getByRole("link", { name: "2 ページ" });
    await expect(second).toHaveAttribute("data-router-link");
    await expect(second).toHaveAttribute("href", "#/keys?page=2");
    await expect(canvas.getByRole("link", { name: "1 ページ" })).toHaveAttribute("aria-current", "page");
    await expect(canvas.queryByRole("link", { name: "前へ" })).toBeNull();
  },
};

export const ButtonsDark: Story = { ...Buttons, globals: { theme: "dark" } };
export const LinksDark: Story = { ...Links, globals: { theme: "dark" } };
