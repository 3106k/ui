import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, screen, waitFor, within } from "storybook/test";
import { Button } from "../button/Button";
import { UIProvider } from "../i18n/UIProvider";
import { Drawer, DrawerClose } from "./Drawer";

const history = Array.from({ length: 40 }, (_, index) => index + 1);

const meta: Meta<typeof Drawer> = {
  component: Drawer,
  args: {
    trigger: <Button>履歴を表示</Button>,
    title: "更新履歴",
    description: "このレコードへの変更を確認できます。",
    children: (
      <ol className="ui:m-0 ui:space-y-4 ui:pl-6">
        {history.map((entry) => (
          <li key={entry}>レコードを更新 ({entry})</li>
        ))}
      </ol>
    ),
    footer: <DrawerClose render={<Button variant="secondary" />}>完了</DrawerClose>,
  },
};
export default meta;
type Story = StoryObj<typeof meta>;
type Context = Parameters<NonNullable<Story["play"]>>[0];

async function openDrawer({ canvas, userEvent }: Context) {
  const trigger = canvas.getByRole("button", { name: "履歴を表示" });
  await userEvent.click(trigger);
  const drawer = await screen.findByRole("dialog", { name: "更新履歴" });
  await waitFor(() => {
    expect(drawer).not.toHaveAttribute("data-starting-style");
    expect(drawer.getBoundingClientRect().right).toBeCloseTo(window.innerWidth);
  });
  return { trigger, drawer };
}

async function expectClosed(trigger: HTMLElement) {
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  await waitFor(() => expect(trigger).toHaveFocus());
}

export const History: Story = {
  play: async (context) => {
    const { drawer } = await openDrawer(context);
    const { userEvent } = context;
    await expect(drawer.getBoundingClientRect().width).toBe(480);
    await waitFor(() => expect(drawer).toContainElement(document.activeElement as HTMLElement));
    for (let i = 0; i < 4; i++) {
      await userEvent.tab();
      await expect(drawer).toContainElement(document.activeElement as HTMLElement);
    }

    const body = within(drawer).getByRole("region", { name: "更新履歴" });
    const heading = within(drawer).getByRole("heading");
    const footerButton = within(drawer).getByRole("button", { name: "完了" });
    const headingTop = heading.getBoundingClientRect().top;
    const footerTop = footerButton.getBoundingClientRect().top;
    await expect(getComputedStyle(body).overflowY).toBe("auto");
    body.scrollTop = body.scrollHeight;
    await expect(body.scrollTop).toBeGreaterThan(0);
    await expect(heading.getBoundingClientRect().top).toBe(headingTop);
    await expect(footerButton.getBoundingClientRect().top).toBe(footerTop);
    body.scrollTop = 0;
    within(drawer).getByRole("button", { name: "閉じる" }).focus();
  },
};

export const HistoryDark: Story = {
  globals: { theme: "dark" },
  play: async (context) => {
    await openDrawer(context);
  },
};

export const HistoryMobile: Story = {
  globals: { viewport: { value: "mobile1", isRotated: false } },
  play: async (context) => {
    const { drawer } = await openDrawer(context);
    await expect(window.innerWidth).toBeLessThan(640);
    await expect(drawer.getBoundingClientRect().width).toBe(window.innerWidth);
  },
};

export const EnglishCloseLabel: Story = {
  decorators: [
    (Story) => (
      <UIProvider locale="en">
        <Story />
      </UIProvider>
    ),
  ],
  play: async (context) => {
    const { drawer } = await openDrawer(context);
    await expect(within(drawer).getByRole("button", { name: "Close" })).toBeVisible();
  },
};

export const CustomCloseLabel: Story = {
  args: { closeLabel: "Dismiss history" },
  decorators: [
    (Story) => (
      <UIProvider locale="en" messages={{ drawer: { close: "Close panel" } }}>
        <Story />
      </UIProvider>
    ),
  ],
  play: async (context) => {
    const { drawer } = await openDrawer(context);
    await expect(within(drawer).getByRole("button", { name: "Dismiss history" })).toBeVisible();
  },
};

export const CloseWithEscape: Story = {
  play: async (context) => {
    const { trigger } = await openDrawer(context);
    await context.userEvent.keyboard("{Escape}");
    await expectClosed(trigger);
  },
};

export const CloseWithBackdrop: Story = {
  render: function Controlled({ trigger: _trigger, ...args }) {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>履歴を表示</Button>
        <Drawer {...args} open={open} onOpenChange={setOpen} />
      </>
    );
  },
  play: async (context) => {
    const { trigger, drawer } = await openDrawer(context);
    const backdrop = document.elementFromPoint(drawer.getBoundingClientRect().left / 2, window.innerHeight / 2);
    if (!(backdrop instanceof HTMLElement)) throw new Error("Drawer backdrop is missing");
    await expect(drawer).not.toContainElement(backdrop);
    await context.userEvent.click(backdrop);
    await expectClosed(trigger);
  },
};

export const CloseWithButtons: Story = {
  play: async (context) => {
    const { trigger, drawer } = await openDrawer(context);
    await context.userEvent.click(within(drawer).getByRole("button", { name: "閉じる" }));
    await expectClosed(trigger);
    const reopened = await openDrawer(context);
    await context.userEvent.click(within(reopened.drawer).getByRole("button", { name: "完了" }));
    await expectClosed(trigger);
  },
};
