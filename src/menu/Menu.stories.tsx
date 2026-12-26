import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, screen, waitFor } from "storybook/test";
import { Button } from "../button/Button";
import { Dialog, DialogClose, IconButton, MenuLinkItem, MenuRadioGroup, MenuRadioItem } from "../index";
import { Menu, MenuGroup, MenuGroupLabel, MenuItem, MenuSeparator, MenuTrigger } from "./Menu";

// API キー一覧の行の操作メニュー
const meta: Meta<typeof Menu> = {
  component: Menu,
  args: {
    trigger: (
      <Button variant="secondary" aria-label="本番サーバー の操作" className="ui:w-8 ui:px-0">
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" fill="currentColor">
          <circle cx="2.5" cy="7" r="1.25" />
          <circle cx="7" cy="7" r="1.25" />
          <circle cx="11.5" cy="7" r="1.25" />
        </svg>
      </Button>
    ),
    children: (
      <>
        <MenuItem>コピー</MenuItem>
        <MenuItem>名前を変更</MenuItem>
        <MenuSeparator />
        <MenuItem tone="danger">失効</MenuItem>
      </>
    ),
  },
};
export default meta;
type Story = StoryObj<typeof meta>;

// 開いて、開くトランジションが終わるまで待つ (a11y 検査は play の後に走る)
async function openAndSettle(
  canvas: Parameters<NonNullable<Story["play"]>>[0]["canvas"],
  userEvent: Parameters<NonNullable<Story["play"]>>[0]["userEvent"],
) {
  const trigger = canvas.getByRole("button", { name: "本番サーバー の操作" });
  await userEvent.click(trigger);
  const menu = await screen.findByRole("menu");
  await waitFor(() => {
    expect(menu).not.toHaveAttribute("data-starting-style");
    expect(getComputedStyle(menu).opacity).toBe("1");
  });
  return { trigger, menu };
}

export const RowActions: Story = {
  play: async ({ canvas, userEvent }) => {
    const { menu } = await openAndSettle(canvas, userEvent);
    await expect(screen.getAllByRole("menuitem")).toHaveLength(3);
    await expect(screen.getByRole("separator")).toBeInTheDocument();
    await waitFor(() => expect(menu).toContainElement(document.activeElement as HTMLElement));
    // 危険な項目 (danger / danger-subtle) のハイライト時のコントラストも a11y 検査に載せる
    await userEvent.keyboard("{End}");
    await waitFor(() => expect(screen.getByRole("menuitem", { name: "失効" })).toHaveFocus());
  },
};

// リンクの項目は render で <a> (利用側はルーターの Link) を渡す
export const WithLink: Story = {
  args: {
    children: (
      <>
        <MenuLinkItem render={<a href="#details" />}>詳細を開く</MenuLinkItem>
        <MenuItem>コピー</MenuItem>
      </>
    ),
  },
  play: async ({ canvas, userEvent }) => {
    await openAndSettle(canvas, userEvent);
    await expect(screen.getByRole("menuitem", { name: "詳細を開く" })).toHaveAttribute("href", "#details");
  },
};

// Enter で開き、↓ で項目を移動し、Escape で閉じてトリガーにフォーカスが戻る
export const KeyboardNavigation: Story = {
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "本番サーバー の操作" });
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    const menu = await screen.findByRole("menu");
    await waitFor(() => expect(menu).toContainElement(document.activeElement as HTMLElement));
    // End で最後の「失効」、↑ で区切り線を飛ばして「名前を変更」
    await userEvent.keyboard("{End}");
    await waitFor(() => expect(screen.getByRole("menuitem", { name: "失効" })).toHaveFocus());
    await userEvent.keyboard("{ArrowUp}");
    await waitFor(() => expect(screen.getByRole("menuitem", { name: "名前を変更" })).toHaveFocus());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

export const RowActionsDark: Story = {
  globals: { theme: "dark" },
  play: async ({ canvas, userEvent }) => {
    await openAndSettle(canvas, userEvent);
    await userEvent.keyboard("{End}");
    await waitFor(() => expect(screen.getByRole("menuitem", { name: "失効" })).toHaveFocus());
  },
};

// 「選択中」の項目 (ラジオ)。テナントやテーマの切り替え用
function TenantMenu({ onValueChange }: { onValueChange?: (v: string) => void }) {
  const [tenant, setTenant] = useState("dev");
  return (
    <Menu trigger={<Button variant="secondary">テナント</Button>}>
      <MenuRadioGroup
        value={tenant}
        onValueChange={(v) => {
          setTenant(v);
          onValueChange?.(v);
        }}
      >
        <MenuRadioItem value="dev">開発</MenuRadioItem>
        <MenuRadioItem value="stg">ステージング</MenuRadioItem>
        <MenuRadioItem value="prod">本番</MenuRadioItem>
      </MenuRadioGroup>
    </Menu>
  );
}

// Base UI の props (render など) は出さない。型の検査 (pnpm typecheck): 下の @ts-expect-error が効かなくなったら Base UI が露出している
export const RadioGroupHidesBaseUi: Story = {
  render: () => (
    <Menu trigger={<Button>開く</Button>}>
      {/* @ts-expect-error: render は MenuRadioGroup の props に無い */}
      <MenuRadioGroup render={<div />} value="a">
        <MenuRadioItem value="a">A</MenuRadioItem>
      </MenuRadioGroup>
    </Menu>
  ),
};

export const SelectedItem: Story = {
  render: () => <TenantMenu />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "テナント" }));
    const menu = await screen.findByRole("menu");
    await waitFor(() => expect(getComputedStyle(menu).opacity).toBe("1"));
    const items = screen.getAllByRole("menuitemradio");
    await expect(items).toHaveLength(3);
    await expect(screen.getByRole("menuitemradio", { name: "開発" })).toHaveAttribute("aria-checked", "true");
    await expect(screen.getByRole("menuitemradio", { name: "本番" })).toHaveAttribute("aria-checked", "false");
    // 選ぶとメニューが閉じ、開き直すと選択が移っている
    await userEvent.click(screen.getByRole("menuitemradio", { name: "本番" }));
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    await userEvent.click(canvas.getByRole("button", { name: "テナント" }));
    await screen.findByRole("menu");
    await expect(screen.getByRole("menuitemradio", { name: "本番" })).toHaveAttribute("aria-checked", "true");
    await expect(screen.getByRole("menuitemradio", { name: "開発" })).toHaveAttribute("aria-checked", "false");
  },
};

export const SelectedItemDark: Story = {
  globals: { theme: "dark" },
  render: () => <TenantMenu />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "テナント" }));
    const menu = await screen.findByRole("menu");
    await waitFor(() => expect(getComputedStyle(menu).opacity).toBe("1"));
    await userEvent.keyboard("{ArrowDown}");
  },
};

// 行の 3 点メニュー (IconButton) の「削除」から、trigger なしの Dialog で確認を開く
function DeleteFromMenu() {
  const [confirm, setConfirm] = useState(false);
  const [deleted, setDeleted] = useState(false);
  return (
    <>
      <Menu trigger={<IconButton aria-label="本番サーバー の操作">⋯</IconButton>}>
        <MenuItem>コピー</MenuItem>
        <MenuSeparator />
        <MenuItem tone="danger" onClick={() => setConfirm(true)}>
          削除
        </MenuItem>
      </Menu>
      <Dialog
        open={confirm}
        onOpenChange={setConfirm}
        title="本番サーバー を削除しますか？"
        description="この操作は取り消せません。"
        footer={
          <>
            <DialogClose render={<Button variant="secondary" />}>キャンセル</DialogClose>
            <DialogClose render={<Button variant="danger" />} onClick={() => setDeleted(true)}>
              削除する
            </DialogClose>
          </>
        }
      />
      <output>{deleted ? "削除しました" : ""}</output>
    </>
  );
}

export const OpenDialogFromItem: Story = {
  render: () => <DeleteFromMenu />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "本番サーバー の操作" }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "削除" }));
    const dialog = await screen.findByRole("dialog", { name: "本番サーバー を削除しますか？" });
    await waitFor(() => {
      expect(dialog).not.toHaveAttribute("data-starting-style");
      expect(getComputedStyle(dialog).opacity).toBe("1");
    });
    await waitFor(() => expect(dialog).toContainElement(document.activeElement as HTMLElement));
    // メニューは閉じている
    await expect(screen.queryByRole("menu")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "削除する" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await expect(canvas.getByText("削除しました")).toBeInTheDocument();
  },
};

// アカウントメニュー: 見出し付きのまとまり (MenuGroup) を MenuRadioGroup と並べる。見出しは group の名前になる
const accountMenu = (variant: "secondary" | "ghost") => (
  <Menu trigger={<MenuTrigger variant={variant}>山田 花子</MenuTrigger>}>
    <MenuGroup>
      <MenuGroupLabel>テナント</MenuGroupLabel>
      <MenuRadioGroup defaultValue="dev">
        <MenuRadioItem value="dev">開発チーム</MenuRadioItem>
        <MenuRadioItem value="prod">本番</MenuRadioItem>
      </MenuRadioGroup>
    </MenuGroup>
    <MenuSeparator />
    <MenuGroup>
      <MenuGroupLabel>アカウント</MenuGroupLabel>
      <MenuItem>設定</MenuItem>
      <MenuItem tone="danger">ログアウト</MenuItem>
    </MenuGroup>
  </Menu>
);

async function openAccount(
  canvas: Parameters<NonNullable<Story["play"]>>[0]["canvas"],
  userEvent: Parameters<NonNullable<Story["play"]>>[0]["userEvent"],
) {
  const trigger = canvas.getByRole("button", { name: "山田 花子" });
  trigger.focus();
  await userEvent.keyboard("{Enter}");
  const menu = await screen.findByRole("menu");
  await waitFor(() => {
    expect(menu).not.toHaveAttribute("data-starting-style");
    expect(getComputedStyle(menu).opacity).toBe("1");
  });
  return { trigger, menu };
}

export const Groups: Story = {
  render: () => accountMenu("secondary"),
  play: async ({ canvas, userEvent }) => {
    const { trigger } = await openAccount(canvas, userEvent);
    await expect(screen.getByRole("group", { name: "テナント" })).toBeInTheDocument();
    await expect(screen.getByRole("group", { name: "アカウント" })).toBeInTheDocument();
    // 見出しは項目ではない (↓ で飛ばされる)
    await expect(screen.getAllByRole("menuitem")).toHaveLength(2);
    await expect(screen.getAllByRole("menuitemradio")).toHaveLength(2);
    // 見出しは項目 (foreground) より薄い色
    await expect(getComputedStyle(screen.getByText("アカウント")).color).not.toBe(
      getComputedStyle(screen.getByRole("menuitem", { name: "設定" })).color,
    );
    // キーボード: ↓ で見出しを飛ばして「開発チーム」→「本番」→「設定」
    await waitFor(() => expect(screen.getByRole("menuitemradio", { name: "開発チーム" })).toHaveFocus());
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    await waitFor(() => expect(screen.getByRole("menuitem", { name: "設定" })).toHaveFocus());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

export const GroupsDark: Story = {
  globals: { theme: "dark" },
  render: () => accountMenu("ghost"),
  play: async ({ canvas, userEvent }) => {
    await openAccount(canvas, userEvent);
    await userEvent.keyboard("{End}");
    await waitFor(() => expect(screen.getByRole("menuitem", { name: "ログアウト" })).toHaveFocus());
  },
};

// trigger の見た目: secondary は Button と同じ枠付き、ghost は枠も地もない。開いている間は地が出る。どちらも ▾ 付き
export const TriggerVariants: Story = {
  render: () => (
    <div className="ui:flex ui:gap-3">
      <Menu trigger={<MenuTrigger>枠あり</MenuTrigger>}>
        <MenuItem>設定</MenuItem>
      </Menu>
      <Menu trigger={<MenuTrigger variant="ghost">枠なし</MenuTrigger>}>
        <MenuItem>設定</MenuItem>
      </Menu>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const outline = canvas.getByRole("button", { name: "枠あり" });
    const ghost = canvas.getByRole("button", { name: "枠なし" });
    await expect(outline).toHaveAttribute("aria-haspopup", "menu");
    await expect(getComputedStyle(outline).borderTopWidth).toBe("1px");
    await expect(getComputedStyle(ghost).borderTopWidth).toBe("0px");
    await expect(getComputedStyle(ghost).backgroundColor).toBe("rgba(0, 0, 0, 0)");
    await userEvent.click(ghost);
    await screen.findByRole("menu");
    await waitFor(() => expect(getComputedStyle(ghost).backgroundColor).not.toBe("rgba(0, 0, 0, 0)"));
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  },
};

export const TriggerVariantsDark: Story = { ...TriggerVariants, globals: { theme: "dark" } };

// マウスで開いても、Escape・項目の選択で閉じたらフォーカスは開いたボタンに戻る
export const ReturnFocusAfterClose: Story = {
  render: () => accountMenu("ghost"),
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "山田 花子" });
    await userEvent.click(trigger);
    await screen.findByRole("menu");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
    // 項目を選んで閉じる (クリックとキーボードの Enter)
    await userEvent.click(trigger);
    await userEvent.click(await screen.findByRole("menuitem", { name: "設定" }));
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
    await userEvent.keyboard("{Enter}");
    await screen.findByRole("menu");
    await userEvent.keyboard("{End}{Enter}");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

function ControlledRowMenu() {
  const [open, setOpen] = useState(false);
  return (
    <Menu open={open} onOpenChange={setOpen} trigger={<IconButton aria-label="行の操作">⋯</IconButton>}>
      <MenuItem>コピー</MenuItem>
      <MenuItem tone="danger">削除</MenuItem>
    </Menu>
  );
}
export const ReturnFocusControlled: Story = {
  render: () => <ControlledRowMenu />,
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "行の操作" });
    await userEvent.click(trigger);
    await screen.findByRole("menu");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
    await userEvent.click(trigger);
    await userEvent.click(await screen.findByRole("menuitem", { name: "コピー" }));
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

// ポップアップはフォーカスリング (4px) より外に出る: 開いたボタンと重ならない
export const GapFromTrigger: Story = {
  render: () => <div className="ui:pt-4">{accountMenu("secondary")}</div>,
  play: async ({ canvas, userEvent }) => {
    const { trigger, menu } = await openAccount(canvas, userEvent);
    const t = trigger.getBoundingClientRect();
    const m = menu.getBoundingClientRect();
    const gap = m.top >= t.bottom ? m.top - t.bottom : t.top - m.bottom;
    await expect(gap).toBeGreaterThanOrEqual(8);
  },
};
