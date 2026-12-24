import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";

// fonts.css が読むフォントが実際に効いているかの確認用 (部品ではない)。
const meta: Meta = { title: "Fonts", tags: ["!autodocs"] };
export default meta;
type Story = StoryObj<typeof meta>;

const loaded = (family: string) =>
  [...document.fonts].filter((f) => f.family.replaceAll('"', "") === family && f.status === "loaded").length;

function Sample() {
  return (
    <div className="ui:flex ui:flex-col ui:gap-3 ui:text-body">
      <p data-testid="sans" className="ui:font-sans">
        Inter と Noto Sans JP: 管理画面のフォント 0123456789
      </p>
      <p data-testid="mono" className="ui:font-mono">
        JetBrains Mono: const apiKey = "sk_live_0123";
      </p>
    </div>
  );
}

async function expectApplied() {
  const sans = document.querySelector('[data-testid="sans"]') as HTMLElement;
  const mono = document.querySelector('[data-testid="mono"]') as HTMLElement;
  // トークンの先頭のファミリ名が、読み込んだフォント名と一致する
  await expect(getComputedStyle(sans).fontFamily).toMatch(/^"Inter Variable", "Noto Sans JP Variable"/);
  await expect(getComputedStyle(mono).fontFamily).toMatch(/^"JetBrains Mono Variable"/);
  // 実際に取得されて使われた (unicode-range の該当 subset だけが loaded になる)
  await document.fonts.ready;
  await waitFor(() => expect(loaded("Inter Variable")).toBeGreaterThan(0));
  await waitFor(() => expect(loaded("Noto Sans JP Variable")).toBeGreaterThan(0));
  await waitFor(() => expect(loaded("JetBrains Mono Variable")).toBeGreaterThan(0));
  await expect(document.fonts.check('13px "Inter Variable"', "A")).toBe(true);
  await expect(document.fonts.check('13px "Noto Sans JP Variable"', "管")).toBe(true);
  // Noto Sans JP は 100 以上に分割されている。表示した文字の分だけが読まれる
  const noto = [...document.fonts].filter((f) => f.family.replaceAll('"', "") === "Noto Sans JP Variable");
  await expect(noto.length).toBeGreaterThan(50);
  await expect(loaded("Noto Sans JP Variable")).toBeLessThan(10);
}

export const Applied: Story = { render: () => <Sample />, play: expectApplied };
export const AppliedDark: Story = { render: () => <Sample />, globals: { theme: "dark" }, play: expectApplied };
