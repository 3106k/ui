import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ComponentProps, forwardRef } from "react";
import { expect, within } from "storybook/test";
import { Button } from "../button/Button";
import { Breadcrumbs, BreadcrumbsItem, Header } from "../header/Header";
import { PageHeader } from "../page-header/PageHeader";
import { Sidebar, SidebarGroup, SidebarItem } from "../sidebar/Sidebar";
import { AppShell } from "./AppShell";

// 画面の骨組みの確認用。実際の利用側は render に TanStack Router の <Link> などを渡す
const meta: Meta<typeof AppShell> = {
  component: AppShell,
  parameters: { layout: "fullscreen" },
};
export default meta;
type Story = StoryObj<typeof meta>;

const keys = [
  ["本番サーバー", "mk_live_4f9a…", "live", "2026-03-12", "2 分前"],
  ["決済バッチ", "mk_live_b21c…", "live", "2026-06-01", "1 時間前"],
  ["ステージング", "mk_test_77de…", "test", "2026-08-20", "昨日"],
  ["CI 用", "mk_test_09aa…", "test", "2025-12-02", "2026-12-20"],
];

function ApiKeysScreen() {
  return (
    <AppShell
      sidebar={
        <Sidebar brand="microgram" footer="組織: 開発チーム">
          <SidebarGroup>
            <SidebarItem href="#keys">ダッシュボード</SidebarItem>
            <SidebarItem href="#keys">使用量</SidebarItem>
            <SidebarItem href="#keys">請求</SidebarItem>
          </SidebarGroup>
          <SidebarGroup label="開発者">
            <SidebarItem href="#keys" current>
              API キー
            </SidebarItem>
            <SidebarItem href="#keys">Webhook</SidebarItem>
            <SidebarItem href="#keys">ログ</SidebarItem>
          </SidebarGroup>
        </Sidebar>
      }
      header={
        <Header
          breadcrumbs={
            <Breadcrumbs>
              <BreadcrumbsItem href="#keys">コンソール</BreadcrumbsItem>
              <BreadcrumbsItem href="#keys">開発者</BreadcrumbsItem>
              <BreadcrumbsItem current>API キー</BreadcrumbsItem>
            </Breadcrumbs>
          }
        >
          <Button variant="secondary" aria-label="アカウントメニュー 山田 花子">
            山田 花子
          </Button>
        </Header>
      }
    >
      <div className="ui:flex ui:flex-col ui:gap-4">
        <PageHeader
          title="API キー"
          description="サーバーから microgram API を呼ぶためのキーです。live キーの利用は請求の対象になります。"
          actions={<Button>＋ API キーを作成</Button>}
        />
        <div className="ui:overflow-x-auto ui:rounded-card ui:border ui:border-border ui:bg-surface">
          <table className="ui:w-full ui:border-collapse">
            <thead>
              <tr className="ui:bg-surface-muted ui:text-left ui:text-caption ui:text-muted">
                {["名前", "prefix", "モード", "作成日", "最終使用"].map((h) => (
                  <th key={h} scope="col" className="ui:border-b ui:border-border ui:px-3 ui:py-2 ui:font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {keys.map(([name, ...cells]) => (
                <tr key={name}>
                  <th scope="row" className="ui:border-b ui:border-border ui:px-3 ui:py-2 ui:text-left">
                    {name}
                  </th>
                  {cells.map((c) => (
                    <td key={c} className="ui:border-b ui:border-border ui:px-3 ui:py-2 ui:text-muted">
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}

// ランドマーク (banner / navigation x2 / main) と現在地の表示
export const ApiKeys: Story = {
  render: () => <ApiKeysScreen />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("banner")).toBeInTheDocument();
    await expect(canvas.queryByRole("complementary")).toBeNull();
    await expect(canvas.getByRole("main")).toBeInTheDocument();
    const sidebar = within(canvas.getByRole("navigation", { name: "メイン" }));
    await expect(sidebar.getByRole("link", { name: "API キー" })).toHaveAttribute("aria-current", "page");
    await expect(sidebar.getByRole("link", { name: "ログ" })).not.toHaveAttribute("aria-current");
    await expect(sidebar.getByRole("list", { name: "開発者" })).toBeInTheDocument();
    const crumbs = within(canvas.getByRole("navigation", { name: "パンくず" }));
    await expect(crumbs.getByText("API キー")).toHaveAttribute("aria-current", "page");
    await expect(crumbs.queryByRole("link", { name: "API キー" })).toBeNull();
    await expect(canvas.getByRole("heading", { level: 1, name: "API キー" })).toBeInTheDocument();
  },
};

// 本文だけスクロールする: 高さを超える内容でも、ヘッダーとサイドバーは画面内に残る
export const ScrollsOnlyMain: Story = {
  render: () => (
    <AppShell
      sidebar={
        <Sidebar brand="microgram">
          <SidebarGroup>
            <SidebarItem href="#keys" current>
              API キー
            </SidebarItem>
          </SidebarGroup>
        </Sidebar>
      }
      header={
        <Header
          breadcrumbs={
            <Breadcrumbs>
              <BreadcrumbsItem current>API キー</BreadcrumbsItem>
            </Breadcrumbs>
          }
        />
      }
    >
      <div style={{ height: 3000 }}>長い本文</div>
    </AppShell>
  ),
  play: async ({ canvas }) => {
    const main = canvas.getByRole("main");
    await expect(main.scrollHeight).toBeGreaterThan(main.clientHeight);
    // 外枠自身は溢れない (= 本文の長さがページ全体に漏れない)
    const shell = main.parentElement as HTMLElement;
    await expect(shell.scrollHeight).toBe(shell.clientHeight);
    await main.scrollTo({ top: 1000 });
    await expect(canvas.getByRole("banner")).toBeVisible();
    await expect(canvas.getByRole("navigation", { name: "メイン" })).toBeVisible();
  },
};

// TanStack Router の <Link> と同じ振る舞いのダミー: ref と props を DOM に渡し、active のとき自分で aria-current="page" を付ける
const Link = forwardRef<HTMLAnchorElement, ComponentProps<"a"> & { to: string; active?: boolean }>(
  ({ to, active, ...props }, ref) => (
    <a ref={ref} href={to} data-router-link="" aria-current={active ? "page" : undefined} {...props} />
  ),
);

// render プロップでリンク部品を差し替えられる。ref・className が届き、Link 側の aria-current で強調される
export const CustomLink: Story = {
  render: () => {
    const ref = (el: HTMLAnchorElement | null) => {
      if (el) el.dataset.refReached = "";
    };
    return (
      <AppShell
        sidebar={
          <Sidebar>
            <SidebarGroup>
              <SidebarItem ref={ref} className="extra-class" render={<Link to="#keys" active />}>
                API キー
              </SidebarItem>
              <SidebarItem render={<Link to="#keys" />}>ログ</SidebarItem>
            </SidebarGroup>
          </Sidebar>
        }
        header={
          <Header
            breadcrumbs={
              <Breadcrumbs>
                <BreadcrumbsItem render={<Link to="#keys" />}>コンソール</BreadcrumbsItem>
                <BreadcrumbsItem current href="#ignored">
                  API キー
                </BreadcrumbsItem>
              </Breadcrumbs>
            }
          />
        }
      >
        <PageHeader title="API キー" />
      </AppShell>
    );
  },
  play: async ({ canvas }) => {
    const nav = within(canvas.getByRole("navigation", { name: "メイン" }));
    const active = nav.getByRole("link", { name: "API キー" });
    await expect(active).toHaveAttribute("data-router-link");
    await expect(active).toHaveAttribute("data-ref-reached");
    await expect(active).toHaveClass("extra-class", "ui:flex");
    await expect(active).toHaveAttribute("aria-current", "page");
    await expect(getComputedStyle(active).fontWeight).toBe("600");
    const other = nav.getByRole("link", { name: "ログ" });
    await expect(other).not.toHaveAttribute("aria-current");
    await expect(getComputedStyle(other).fontWeight).not.toBe("600");
    await expect(canvas.getByRole("link", { name: "コンソール" })).toHaveAttribute("data-router-link");
    // 現在のパンくずはリンクにならず、a 用の props も付かない
    const current = within(canvas.getByRole("navigation", { name: "パンくず" })).getByText("API キー");
    await expect(current.tagName).toBe("SPAN");
    await expect(current).not.toHaveAttribute("href");
  },
};

// 利用側が preflight なしで body の既定 margin (8px) を残していても、文書全体はスクロールしない
export const IgnoresBodyMargin: Story = {
  render: () => <ApiKeysScreen />,
  play: async () => {
    // テスト環境の body は height / min-height が 100% なので、利用側の素の body (高さは内容次第) に揃えてから測る
    document.body.style.margin = "8px";
    document.body.style.height = "auto";
    document.body.style.minHeight = "0";
    try {
      const root = document.documentElement;
      await expect(root.scrollHeight).toBe(root.clientHeight);
      await expect(root.scrollWidth).toBe(root.clientWidth);
    } finally {
      document.body.style.margin = "";
      document.body.style.height = "";
      document.body.style.minHeight = "";
    }
  },
};

// ダークでも a11y (コントラスト) を検査する
export const ApiKeysDark: Story = {
  globals: { theme: "dark" },
  render: () => <ApiKeysScreen />,
};
