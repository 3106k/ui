import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ComponentProps, forwardRef, useState } from "react";
import { expect, screen, waitFor, within } from "storybook/test";
import { Button } from "../button/Button";
import { Breadcrumbs, BreadcrumbsItem, Header } from "../header/Header";
import { Menu, MenuItem, MenuTrigger } from "../menu/Menu";
import { PageHeader } from "../page-header/PageHeader";
import { Sidebar, SidebarGroup, SidebarItem, type SidebarItemProps } from "../sidebar/Sidebar";
import { hoverStyle } from "../testing/hoverStyle";
import { AppShell, type AppShellProps } from "./AppShell";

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

function ApiKeysScreen({
  logsProps,
  ...props
}: Pick<AppShellProps, "open" | "onOpenChange"> & { logsProps?: Partial<SidebarItemProps> }) {
  return (
    <AppShell
      {...props}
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
            <SidebarItem href="#keys" {...logsProps}>
              ログ
            </SidebarItem>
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
        {/* 狭い幅では横スクロールになるので、キーボードで届く region にする (axe: scrollable-region-focusable) */}
        <section
          aria-label="API キー一覧"
          // biome-ignore lint/a11y/noNoninteractiveTabindex: 上記の理由
          tabIndex={0}
          className="ui:overflow-x-auto ui:rounded-card ui:border ui:border-border ui:bg-surface"
        >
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
        </section>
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
    // 広い幅ではハンバーガーボタンは出ない
    await expect(canvas.queryByRole("button", { name: "メニューを開く" })).toBeNull();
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

// ---- 狭い幅 (md 未満): サイドバーはドロワー。viewport を 320px にして検査する ----
const mobile = { viewport: { value: "mobile1", isRotated: false } };
type Ctx = Parameters<NonNullable<Story["play"]>>[0];

// 開いて、開くトランジションが終わる (data-starting-style が外れ、スライドが完了して opacity 1) まで待つ。a11y 検査は play の後に走る。
async function openDrawer({ canvas, userEvent }: Pick<Ctx, "canvas" | "userEvent">) {
  const button = canvas.getByRole("button", { name: "メニューを開く" });
  await expect(button).toHaveAttribute("aria-expanded", "false");
  await userEvent.click(button);
  const drawer = await screen.findByRole("dialog", { name: "メニュー" });
  await waitFor(() => {
    expect(drawer).not.toHaveAttribute("data-starting-style");
    expect(drawer.getBoundingClientRect().left).toBe(0);
  });
  await expect(button).toHaveAttribute("aria-expanded", "true");
  await expect(button).toHaveAttribute("aria-controls", drawer.id);
  return { button, drawer };
}

// 閉じた状態: ボタンだけ出て、サイドバーは (a11y ツリーにも) 出ない
export const MobileClosed: Story = {
  globals: mobile,
  render: () => <ApiKeysScreen />,
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "メニューを開く" });
    await expect(button).toHaveAttribute("aria-expanded", "false");
    // 正方形のボタン (32px)
    await expect(button.getBoundingClientRect().width).toBe(32);
    await expect(button.getBoundingClientRect().height).toBe(32);
    await expect(canvas.queryByRole("navigation", { name: "メイン" })).toBeNull();
    await expect(screen.queryByRole("dialog")).toBeNull();
  },
};

// 開いたまま終える (a11y 検査がドロワーに当たる)。フォーカスはドロワー内に入り、外は操作できない
export const MobileOpen: Story = {
  globals: mobile,
  render: () => <ApiKeysScreen />,
  play: async ({ canvas, userEvent }) => {
    const { drawer } = await openDrawer({ canvas, userEvent });
    await waitFor(() => expect(drawer).toContainElement(document.activeElement as HTMLElement));
    await expect(within(drawer).getByRole("navigation", { name: "メイン" })).toBeVisible();
    // Tab を繰り返してもドロワーの外には出ない
    for (let i = 0; i < 8; i++) {
      await userEvent.tab();
      await expect(drawer).toContainElement(document.activeElement as HTMLElement);
    }
  },
};

export const MobileOpenDark: Story = {
  globals: { ...mobile, theme: "dark" },
  render: () => <ApiKeysScreen />,
  play: async ({ canvas, userEvent }) => {
    await openDrawer({ canvas, userEvent });
  },
};

// Escape で閉じ、フォーカスがボタンに戻る
export const MobileEscape: Story = {
  globals: mobile,
  render: () => <ApiKeysScreen />,
  play: async ({ canvas, userEvent }) => {
    const { button } = await openDrawer({ canvas, userEvent });
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(button).toHaveFocus());
    await expect(button).toHaveAttribute("aria-expanded", "false");
  },
};

// scrim (ドロワーの右の暗い所) のクリックで閉じる
export const MobileScrim: Story = {
  globals: mobile,
  render: () => <ApiKeysScreen />,
  play: async ({ canvas, userEvent }) => {
    const { button, drawer } = await openDrawer({ canvas, userEvent });
    const scrim = document.elementFromPoint(drawer.getBoundingClientRect().right + 20, 300) as HTMLElement;
    await expect(drawer).not.toContainElement(scrim);
    await userEvent.click(scrim);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(button).toHaveFocus());
  },
};

// 項目の選択 (リンク遷移) で閉じる。利用側の onClick も呼ばれる (テストページが遷移しないよう preventDefault する)
export const MobileSelectItem: Story = {
  globals: mobile,
  render: () => (
    <ApiKeysScreen
      logsProps={{
        onClick: (e) => {
          e.preventDefault();
          document.body.dataset.logsClicked = "";
        },
      }}
    />
  ),
  play: async ({ canvas, userEvent }) => {
    const { button, drawer } = await openDrawer({ canvas, userEvent });
    await userEvent.click(within(drawer).getByRole("link", { name: "ログ" }));
    await expect(document.body).toHaveAttribute("data-logs-clicked");
    delete document.body.dataset.logsClicked;
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(button).toHaveFocus());
  },
};

function ControlledScreen() {
  const [open, setOpen] = useState(true);
  return (
    <>
      <ApiKeysScreen open={open} onOpenChange={setOpen} />
      <output className="ui:fixed ui:right-2 ui:bottom-2">{open ? "開いている" : "閉じている"}</output>
    </>
  );
}

// open / onOpenChange で外から制御できる
export const MobileControlled: Story = {
  globals: mobile,
  render: () => <ControlledScreen />,
  play: async ({ canvas, userEvent }) => {
    await screen.findByRole("dialog", { name: "メニュー" });
    // 開いている間、外側は aria-hidden になる
    await expect(canvas.getByRole("button", { name: "メニューを開く", hidden: true })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.getByText("閉じている")).toBeInTheDocument());
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  },
};

// 修飾キー付き・中クリック (新しいタブで開く操作) では閉じない。遷移はテストページが動かないよう preventDefault する
export const MobileModifiedClickKeepsOpen: Story = {
  globals: mobile,
  render: () => <ApiKeysScreen logsProps={{ onClick: (e) => e.preventDefault() }} />,
  play: async ({ canvas, userEvent }) => {
    const { drawer } = await openDrawer({ canvas, userEvent });
    const link = within(drawer).getByRole("link", { name: "ログ" });
    for (const key of ["Control", "Meta", "Shift", "Alt"]) {
      await userEvent.keyboard(`{${key}>}`);
      await userEvent.click(link);
      await userEvent.keyboard(`{/${key}}`);
      await expect(screen.getByRole("dialog")).toBeInTheDocument();
    }
    // 中クリック
    link.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, button: 1 }));
    await expect(screen.getByRole("dialog")).toBeInTheDocument();
    // 修飾キーなしの左クリックなら閉じる
    await userEvent.click(link);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  },
};

// render で差し替えたリンク (ルーターの <Link> 相当。自分で preventDefault して遷移する) でも閉じ、利用側の onClick も呼ばれる
export const MobileRouterLink: Story = {
  globals: mobile,
  render: () => (
    <ApiKeysScreen
      logsProps={{
        render: (
          <Link
            to="#keys"
            onClick={(e) => {
              e.preventDefault();
            }}
          />
        ),
        onClick: () => {
          document.body.dataset.logsClicked = "";
        },
      }}
    />
  ),
  play: async ({ canvas, userEvent }) => {
    const { button, drawer } = await openDrawer({ canvas, userEvent });
    const link = within(drawer).getByRole("link", { name: "ログ" });
    await expect(link).toHaveAttribute("data-router-link");
    await userEvent.click(link);
    await expect(document.body).toHaveAttribute("data-logs-clicked");
    delete document.body.dataset.logsClicked;
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(button).toHaveFocus());
  },
};

// 広い幅のまま open=true を渡されても、ドロワーは開かず (modal で外側を塞がず) onOpenChange(false) で閉じる
export const WideControlledOpenCloses: Story = {
  render: () => <ControlledScreen />,
  play: async ({ canvas }) => {
    await waitFor(() => expect(screen.getByText("閉じている")).toBeInTheDocument());
    await expect(screen.queryByRole("dialog")).toBeNull();
    await expect(canvas.getByRole("main")).not.toHaveAttribute("aria-hidden");
    await expect(canvas.getByRole("navigation", { name: "メイン" })).toBeVisible();
  },
};

// 狭い幅で開いたまま広い幅に変わると閉じ、フォーカスは (display:none のボタンではなく) 本文に行く
export const MobileWidensWhileOpen: Story = {
  globals: mobile,
  render: () => <ApiKeysScreen />,
  play: async ({ canvas, userEvent }) => {
    const real = window.matchMedia.bind(window);
    let wide = false;
    const listeners = new Set<(e: MediaQueryListEvent) => void>();
    window.matchMedia = (q: string) => {
      if (!q.includes("48rem")) return real(q);
      return {
        get matches() {
          return wide;
        },
        media: q,
        addEventListener: (_: string, l: (e: MediaQueryListEvent) => void) => listeners.add(l),
        removeEventListener: (_: string, l: (e: MediaQueryListEvent) => void) => listeners.delete(l),
      } as unknown as MediaQueryList;
    };
    try {
      await openDrawer({ canvas, userEvent });
      wide = true;
      for (const l of listeners) l({ matches: true } as MediaQueryListEvent);
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
      await waitFor(() => expect(canvas.getByRole("main")).toHaveFocus());
    } finally {
      window.matchMedia = real;
    }
  },
};

// ---- 畳める サイドバー (md 以上) と、項目のアイコン ----
const icon = (d: string) => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    aria-hidden="true"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d={d} />
  </svg>
);
const home = icon("M3 10.5 12 3l9 7.5V21H3z");
const key = icon("M15 7a4 4 0 1 1-3.5 6L3 21v-3l2-2h2v-2l2.5-2.5A4 4 0 0 1 15 7z");
const log = icon("M4 5h16M4 12h16M4 19h10");

function IconScreen(props: Pick<AppShellProps, "collapsed" | "onCollapsedChange" | "open" | "onOpenChange">) {
  return (
    <AppShell
      {...props}
      sidebar={
        <Sidebar brand="microgram" footer="組織: 開発チーム">
          <SidebarGroup>
            <SidebarItem href="#keys" icon={home}>
              ダッシュボード
            </SidebarItem>
          </SidebarGroup>
          <SidebarGroup label="開発者">
            <SidebarItem href="#keys" icon={key} current>
              API キー
            </SidebarItem>
            <SidebarItem href="#keys" icon={log}>
              ログ
            </SidebarItem>
          </SidebarGroup>
        </Sidebar>
      }
      header={
        <Header
          collapsible
          breadcrumbs={
            <Breadcrumbs>
              <BreadcrumbsItem current>API キー</BreadcrumbsItem>
            </Breadcrumbs>
          }
        />
      }
    >
      <PageHeader title="API キー" />
    </AppShell>
  );
}

// 上のテナント切り替え: 広いときは名前付きの trigger、畳んだときはアイコン 1 つ (名前は aria-label)
function TenantScreen(props: Pick<AppShellProps, "collapsed">) {
  return (
    <AppShell
      {...props}
      sidebar={
        <Sidebar
          brand={
            <Menu trigger={<MenuTrigger variant="ghost">開発チーム</MenuTrigger>}>
              <MenuItem>本番</MenuItem>
            </Menu>
          }
          collapsedBrand={
            <Menu
              trigger={<MenuTrigger variant="ghost" aria-label="テナント: 開発チーム" className="ui:w-8 ui:px-0" />}
            >
              <MenuItem>本番</MenuItem>
            </Menu>
          }
        >
          <SidebarGroup>
            <SidebarItem href="#keys" icon={home}>
              ダッシュボード
            </SidebarItem>
          </SidebarGroup>
        </Sidebar>
      }
      header={<Header collapsible />}
    >
      <PageHeader title="API キー" />
    </AppShell>
  );
}

const sidebarWidth = (canvas: Ctx["canvas"]) =>
  (canvas.getByRole("navigation", { name: "メイン" }).closest("[id]") as HTMLElement).getBoundingClientRect().width;

// 項目のアイコン: 既定は muted、ホバーと選択中は文字と同じ色
export const ItemIcons: Story = {
  render: () => <IconScreen />,
  play: async ({ canvas }) => {
    const nav = within(canvas.getByRole("navigation", { name: "メイン" }));
    const probe = document.createElement("span");
    probe.className = "ui:text-muted";
    canvas.getByRole("main").append(probe);
    const muted = getComputedStyle(probe).color;
    probe.remove();
    const svgOf = (name: string) => nav.getByRole("link", { name }).querySelector("svg") as SVGElement;
    await expect(getComputedStyle(svgOf("ログ")).color).toBe(muted);
    // ホバー (:hover は合成イベントでは成立しない): アイコンを包む span がグループのホバーで foreground になる
    await expect(hoverStyle(svgOf("ログ").parentElement as Element, "color")).toContain("--ui-color-foreground");
    const current = nav.getByRole("link", { name: "API キー" });
    await expect(getComputedStyle(svgOf("API キー")).color).toBe(getComputedStyle(current).color);
    await expect(getComputedStyle(svgOf("API キー")).color).not.toBe(muted);
  },
};

// グループ見出し: 項目の太字と見分けられるよう、太字にしない。右に細い線が伸びる
export const GroupHeading: Story = {
  render: () => <IconScreen />,
  play: async ({ canvas }) => {
    const nav = within(canvas.getByRole("navigation", { name: "メイン" }));
    const heading = nav.getByText("開発者").closest("p") as HTMLElement;
    await expect(Number(getComputedStyle(heading).fontWeight)).toBeLessThan(600);
    await expect(getComputedStyle(heading, "::after").content).not.toBe("none");
    // 見出しは今までどおりリストの名前になる
    await expect(nav.getByRole("list", { name: "開発者" })).toBeInTheDocument();
  },
};

export const ItemIconsDark: Story = { globals: { theme: "dark" }, render: () => <IconScreen /> };

// 畳んだ状態: 細い列にアイコンだけ。項目名は a11y の名前に残り、ホバー・フォーカスで Tooltip に出る
export const Collapsed: Story = {
  render: () => <IconScreen collapsed />,
  play: async ({ canvas, userEvent }) => {
    await expect(sidebarWidth(canvas)).toBe(57);
    const nav = within(canvas.getByRole("navigation", { name: "メイン" }));
    const link = nav.getByRole("link", { name: "ログ" });
    // 文字は見えない (a11y の名前としては残る)
    await expect(link.getBoundingClientRect().width).toBe(32);
    await expect(nav.getByRole("list", { name: "開発者" })).toBeInTheDocument();
    await expect(canvas.queryByText("組織: 開発チーム")).toBeNull();
    const toggle = canvas.getByRole("button", { name: "サイドバーの開閉" });
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await userEvent.hover(link);
    const tip = await screen.findByText("ログ", { selector: "[data-side]" });
    await waitFor(() => expect(getComputedStyle(tip).opacity).toBe("1"));
  },
};

export const CollapsedDark: Story = {
  globals: { theme: "dark" },
  render: () => <IconScreen collapsed />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(
      within(canvas.getByRole("navigation", { name: "メイン" })).getByRole("link", { name: "ログ" }),
    );
    const tip = await screen.findByText("ログ", { selector: "[data-side]" });
    await waitFor(() => expect(getComputedStyle(tip).opacity).toBe("1"));
  },
};

// Header のボタンで開閉する (非制御)。aria-expanded が追従し、広げると Tooltip は出ない
export const ToggleCollapse: Story = {
  render: () => <IconScreen />,
  play: async ({ canvas, userEvent }) => {
    const toggle = canvas.getByRole("button", { name: "サイドバーの開閉" });
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(toggle).toHaveAttribute(
      "aria-controls",
      canvas.getByRole("navigation", { name: "メイン" }).closest("[id]")?.id ?? "",
    );
    await expect(sidebarWidth(canvas)).toBe(256);
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(sidebarWidth(canvas)).toBe(57);
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(sidebarWidth(canvas)).toBe(256);
  },
};

function ControlledCollapse() {
  const [collapsed, setCollapsed] = useState(true);
  return (
    <>
      <IconScreen collapsed={collapsed} onCollapsedChange={setCollapsed} />
      <output className="ui:fixed ui:right-2 ui:bottom-2">{collapsed ? "畳んでいる" : "広げている"}</output>
    </>
  );
}

// collapsed / onCollapsedChange で外から持てる
export const ControlledCollapsed: Story = {
  render: () => <ControlledCollapse />,
  play: async ({ canvas, userEvent }) => {
    await expect(sidebarWidth(canvas)).toBe(57);
    await userEvent.click(canvas.getByRole("button", { name: "サイドバーの開閉" }));
    await expect(screen.getByText("広げている")).toBeInTheDocument();
    await expect(sidebarWidth(canvas)).toBe(256);
  },
};

// 狭い幅では畳む状態に関係なく、ドロワーは項目名つきで開き、畳むボタンは出ない
export const MobileIgnoresCollapsed: Story = {
  globals: mobile,
  render: () => <IconScreen collapsed />,
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.queryByRole("button", { name: "サイドバーの開閉" })).toBeNull();
    const { drawer } = await openDrawer({ canvas, userEvent });
    const link = within(drawer).getByRole("link", { name: "ログ" });
    await expect(link.getBoundingClientRect().width).toBeGreaterThan(100);
    await expect(within(drawer).getByText("ログ")).toBeVisible();
  },
};

// 畳んだサイドバーで icon の無い項目: 32px に収まるよう名前を省略 (truncate) し、Tooltip で全文を出す
export const CollapsedWithoutIcon: Story = {
  render: () => (
    <AppShell
      collapsed
      sidebar={
        <Sidebar>
          <SidebarGroup>
            <SidebarItem href="#keys">ダッシュボードの設定</SidebarItem>
          </SidebarGroup>
        </Sidebar>
      }
      header={<Header collapsible />}
    >
      <PageHeader title="設定" />
    </AppShell>
  ),
  play: async ({ canvas, userEvent }) => {
    const link = within(canvas.getByRole("navigation", { name: "メイン" })).getByRole("link", {
      name: "ダッシュボードの設定",
    });
    await expect(getComputedStyle(link.firstElementChild as Element).textOverflow).toBe("ellipsis");
    await userEvent.hover(link);
    const tip = await screen.findByText("ダッシュボードの設定", { selector: "[data-side]" });
    await waitFor(() => expect(getComputedStyle(tip).opacity).toBe("1"));
  },
};

// 畳むと collapsedBrand に切り替わる (広いときの brand は出ない)。幅 57px の中に収まり、キーボードで開ける
export const CollapsedBrand: Story = {
  render: () => <TenantScreen />,
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getAllByRole("button", { name: "開発チーム" })[0]).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "テナント: 開発チーム" })).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "サイドバーの開閉" }));
    await expect(sidebarWidth(canvas)).toBe(57);
    const mark = canvas.getByRole("button", { name: "テナント: 開発チーム" });
    await expect(canvas.queryByRole("button", { name: "開発チーム" })).toBeNull();
    const nav = canvas.getByRole("navigation", { name: "メイン" }).closest("[id]") as HTMLElement;
    await expect(mark.getBoundingClientRect().right).toBeLessThanOrEqual(nav.getBoundingClientRect().right);
    mark.focus();
    await userEvent.keyboard("{Enter}");
    await expect(await screen.findByRole("menuitem", { name: "本番" })).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(mark).toHaveFocus());
  },
};

export const CollapsedBrandDark: Story = {
  globals: { theme: "dark" },
  render: () => <TenantScreen collapsed />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "テナント: 開発チーム" })).toBeVisible();
  },
};

// ドロワー (狭い幅) は畳まれないので、collapsed でも brand のほうが出る
export const MobileUsesBrand: Story = {
  globals: mobile,
  render: () => <TenantScreen collapsed />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "メニューを開く" }));
    const drawer = await screen.findByRole("dialog");
    await expect(within(drawer).getByRole("button", { name: "開発チーム" })).toBeVisible();
    await expect(within(drawer).queryByRole("button", { name: "テナント: 開発チーム" })).toBeNull();
  },
};
