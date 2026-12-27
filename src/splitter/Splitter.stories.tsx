import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fireEvent, userEvent } from "storybook/test";
import { Splitter } from "./Splitter";

const meta: Meta<typeof Splitter> = { component: Splitter };
export default meta;
type Story = StoryObj<typeof meta>;

function Demo({ side = "start", withDefault = true }: { side?: "start" | "end"; withDefault?: boolean }) {
  const [w, setW] = useState(264);
  const panel = (
    <div id="panel" style={{ width: w }} className="ui:shrink-0 ui:p-3 ui:text-body">
      幅 {w}px
    </div>
  );
  const main = <div className="ui:min-w-0 ui:flex-1 ui:p-3 ui:text-body">本文</div>;
  return (
    <div className="ui:flex ui:h-40 ui:border ui:border-border">
      {side === "start" && panel}
      <Splitter
        aria-label="パネルの幅"
        aria-controls="panel"
        value={w}
        onChange={setW}
        min={200}
        max={400}
        defaultValue={withDefault ? 264 : undefined}
        side={side}
      />
      {side === "start" ? main : null}
      {side === "end" && main}
      {side === "end" && panel}
    </div>
  );
}

export const Left: Story = {
  render: () => <Demo />,
  play: async ({ canvas }) => {
    const sep = canvas.getByRole("separator", { name: "パネルの幅" });
    await expect(sep).toHaveAttribute("aria-valuenow", "264");
    await expect(sep).toHaveAttribute("aria-valuemin", "200");
    await expect(sep).toHaveAttribute("aria-valuemax", "400");
    sep.focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(sep).toHaveAttribute("aria-valuenow", "280");
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    await expect(sep).toHaveAttribute("aria-valuenow", "248");
    await userEvent.keyboard("{End}");
    await expect(sep).toHaveAttribute("aria-valuenow", "400");
    await userEvent.keyboard("{ArrowRight}");
    await expect(sep).toHaveAttribute("aria-valuenow", "400");
    await userEvent.keyboard("{Home}");
    await expect(sep).toHaveAttribute("aria-valuenow", "200");
    await userEvent.keyboard("{Enter}");
    await expect(sep).toHaveAttribute("aria-valuenow", "264");
  },
};

export const LeftDrag: Story = {
  render: () => <Demo />,
  play: async ({ canvas }) => {
    const sep = canvas.getByRole("separator");
    fireEvent.pointerDown(sep, { button: 0, clientX: 100, pointerId: 1 });
    fireEvent.pointerMove(sep, { clientX: 140, pointerId: 1 });
    await expect(sep).toHaveAttribute("aria-valuenow", "304");
    fireEvent.pointerMove(sep, { clientX: 900, pointerId: 1 });
    await expect(sep).toHaveAttribute("aria-valuenow", "400");
    fireEvent.pointerUp(sep, { pointerId: 1 });
    fireEvent.pointerMove(sep, { clientX: 0, pointerId: 1 });
    await expect(sep).toHaveAttribute("aria-valuenow", "400");
    await userEvent.dblClick(sep);
    await expect(sep).toHaveAttribute("aria-valuenow", "264");
  },
};

/** 右のパネル: ← で広がり、→ で狭まる (Shift で 5 倍) */
export const Right: Story = {
  render: () => <Demo side="end" />,
  play: async ({ canvas }) => {
    const sep = canvas.getByRole("separator");
    sep.focus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(sep).toHaveAttribute("aria-valuenow", "280");
    await userEvent.keyboard("{Shift>}{ArrowRight}{/Shift}");
    await expect(sep).toHaveAttribute("aria-valuenow", "200");
  },
};

export const RightDrag: Story = {
  render: () => <Demo side="end" />,
  play: async ({ canvas }) => {
    const sep = canvas.getByRole("separator");
    fireEvent.pointerDown(sep, { button: 0, clientX: 500, pointerId: 1 });
    fireEvent.pointerMove(sep, { clientX: 460, pointerId: 1 });
    await expect(sep).toHaveAttribute("aria-valuenow", "304");
    fireEvent.pointerUp(sep, { pointerId: 1 });
  },
};

/** defaultValue を省くと、Enter・ダブルクリックでは動かない。修飾キー付きの矢印も無視する */
export const NoDefault: Story = {
  render: () => <Demo withDefault={false} />,
  play: async ({ canvas }) => {
    const sep = canvas.getByRole("separator");
    sep.focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(sep).toHaveAttribute("aria-valuenow", "280");
    await userEvent.keyboard("{Enter}");
    await userEvent.dblClick(sep);
    await expect(sep).toHaveAttribute("aria-valuenow", "280");
    await userEvent.keyboard("{Alt>}{ArrowRight}{/Alt}{Meta>}{ArrowLeft}{/Meta}");
    await expect(sep).toHaveAttribute("aria-valuenow", "280");
  },
};

/** 範囲外の value は範囲内に収めて見せ、別の指 (pointerId) の操作は無視する */
export const OutOfRange: Story = {
  render: () => {
    const [w, setW] = useState(500);
    return <Splitter aria-label="幅" value={w} onChange={setW} min={200} max={400} />;
  },
  play: async ({ canvas }) => {
    const sep = canvas.getByRole("separator");
    await expect(sep).toHaveAttribute("aria-valuenow", "400");
    fireEvent.pointerDown(sep, { button: 0, clientX: 100, pointerId: 1 });
    fireEvent.pointerDown(sep, { button: 0, clientX: 900, pointerId: 2 });
    fireEvent.pointerMove(sep, { clientX: 900, pointerId: 2 });
    await expect(sep).toHaveAttribute("aria-valuenow", "400");
    fireEvent.pointerMove(sep, { clientX: 60, pointerId: 1 });
    await expect(sep).toHaveAttribute("aria-valuenow", "360");
    fireEvent.pointerUp(sep, { pointerId: 2 });
    fireEvent.pointerMove(sep, { clientX: 40, pointerId: 1 });
    await expect(sep).toHaveAttribute("aria-valuenow", "340");
    fireEvent.pointerUp(sep, { pointerId: 1 });
  },
};

export const LeftDark: Story = { ...Left, globals: { theme: "dark" } };
