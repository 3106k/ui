import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

const steps = [1, 2, 3, 4, 5] as const;

const meta: Meta = { title: "tokens/ChartColors" };
export default meta;
type Story = StoryObj<typeof meta>;

function Swatches() {
  return (
    <ul className="ui:m-0 ui:flex ui:list-none ui:flex-col ui:gap-2 ui:p-0 ui:font-sans ui:text-body ui:text-foreground">
      {steps.map((n) => (
        <li key={n} className="ui:flex ui:items-center ui:gap-2">
          <span
            data-swatch={n}
            aria-hidden="true"
            className="ui:inline-block ui:h-3 ui:w-3 ui:rounded-sm"
            style={{ background: `var(--ui-color-chart-${n})` }}
          />
          <span>系列 {n}</span>
        </li>
      ))}
    </ul>
  );
}

function channel(v: number) {
  const c = v / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}
function luminance(css: string) {
  const m = css.match(/\d+(\.\d+)?/g)?.map(Number) ?? [];
  return 0.2126 * channel(m[0] ?? 0) + 0.7152 * channel(m[1] ?? 0) + 0.0722 * channel(m[2] ?? 0);
}
function ratio(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

// 5 段すべてが地 (surface) に 3:1 以上 (非テキストの図形)、隣り合う段は見分けられる (1.25:1 以上)。
// 色名は getComputedStyle が rgb() にして返す
async function check() {
  const surface = getComputedStyle(document.body).getPropertyValue("--ui-color-surface");
  const probe = document.createElement("div");
  document.body.append(probe);
  const resolve = (v: string) => {
    probe.style.color = v;
    return getComputedStyle(probe).color;
  };
  const bg = resolve(surface.trim());
  const colors = steps.map((n) => resolve(`var(--ui-color-chart-${n})`));
  probe.remove();
  for (const c of colors) {
    await expect(c).toMatch(/^rgb/);
    await expect(ratio(c, bg)).toBeGreaterThanOrEqual(3);
  }
  for (let i = 0; i < 4; i++)
    await expect(ratio(colors[i] as string, colors[i + 1] as string)).toBeGreaterThanOrEqual(1.25);
}

export const Light: Story = { render: () => <Swatches />, play: check };
export const Dark: Story = { render: () => <Swatches />, globals: { theme: "dark" }, play: check };
