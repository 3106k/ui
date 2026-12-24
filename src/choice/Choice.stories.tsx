import type { Meta, StoryObj } from "@storybook/react-vite";
import { createRef, useState } from "react";
import { expect } from "storybook/test";
import { Textarea } from "../field/Textarea";
import { Checkbox, CheckboxGroup } from "./Checkbox";
import { RadioGroup } from "./RadioGroup";
import { Switch } from "./Switch";

const meta: Meta = { title: "Choice" };
export default meta;
type Story = StoryObj;

const modes = [
  { value: "test", label: "test", description: "課金されません。開発・検証用です。" },
  { value: "live", label: "live", description: "利用量が請求の対象になります。" },
];

function ApiKeyForm() {
  return (
    <form aria-label="API キーの発行" className="ui:flex ui:max-w-md ui:flex-col ui:gap-4">
      <RadioGroup label="モード" name="mode" defaultValue="test" options={modes} />
      <CheckboxGroup label="権限" description="必要最小限にしてください。" name="scopes" defaultValue={["read"]}>
        <Checkbox value="read" label="読み取り" />
        <Checkbox value="write" label="書き込み" description="データの作成・更新ができます。" />
        <Checkbox value="admin" label="管理" />
      </CheckboxGroup>
      <Switch label="有効にする" name="enabled" defaultChecked />
      <Textarea label="メモ" description="用途を残しておくと、あとで見分けられます。" rows={4} name="memo" />
    </form>
  );
}

export const ApiKey: Story = {
  render: () => <ApiKeyForm />,
  play: async ({ canvas, userEvent }) => {
    const live = canvas.getByRole("radio", { name: /live/ });
    await userEvent.click(live);
    await expect(live).toBeChecked();
    await expect(canvas.getByRole("radio", { name: /test/ })).not.toBeChecked();
    await expect(live).toHaveAccessibleDescription("利用量が請求の対象になります。");

    const write = canvas.getByRole("checkbox", { name: /書き込み/ });
    await userEvent.click(write);
    await expect(write).toBeChecked();
    await expect(canvas.getByRole("checkbox", { name: /読み取り/ })).toBeChecked();
    // グループの補足文も一緒に読まれる (Base UI の Field の仕様)
    await expect(write).toHaveAccessibleDescription(expect.stringContaining("データの作成・更新ができます。"));

    const sw = canvas.getByRole("switch", { name: "有効にする" });
    await expect(sw).toBeChecked();
    await userEvent.click(sw);
    await expect(sw).not.toBeChecked();

    const memo = canvas.getByLabelText("メモ");
    await userEvent.type(memo, "本番サーバー用");
    await expect(memo).toHaveValue("本番サーバー用");
    await expect(memo).toHaveAttribute("rows", "4");
  },
};

export const ApiKeyDark: Story = { ...ApiKey, globals: { theme: "dark" } };

export const CheckboxStates: Story = {
  render: () => (
    <div className="ui:flex ui:flex-col ui:gap-2">
      <Checkbox label="同意する" description="利用規約を確認しました。" />
      <Checkbox label="選択済み" defaultChecked />
      <Checkbox label="無効" disabled />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const c = canvas.getByRole("checkbox", { name: "同意する" });
    await userEvent.keyboard("{Tab}");
    await expect(c).toHaveFocus();
    await userEvent.keyboard(" ");
    await expect(c).toBeChecked();
    await expect(canvas.getByRole("checkbox", { name: "無効" })).toHaveAttribute("aria-disabled", "true");
  },
};

export const CheckboxStatesDark: Story = { ...CheckboxStates, globals: { theme: "dark" } };

export const GroupWithError: Story = {
  render: () => (
    <CheckboxGroup label="権限" error="権限を 1 つ以上選んでください" name="scopes">
      <Checkbox value="read" label="読み取り" />
      <Checkbox value="write" label="書き込み" />
    </CheckboxGroup>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("group", { name: "権限" })).toBeInTheDocument();
    await expect(canvas.getByText("権限を 1 つ以上選んでください")).toBeVisible();
    for (const box of canvas.getAllByRole("checkbox")) {
      await expect(box).toHaveAttribute("aria-invalid", "true");
      await expect(box).toHaveAccessibleDescription(expect.stringContaining("権限を 1 つ以上選んでください"));
    }
  },
};

export const GroupWithErrorDark: Story = { ...GroupWithError, globals: { theme: "dark" } };

export const RadioWithError: Story = {
  render: () => <RadioGroup label="モード" options={modes} error="モードを選んでください" />,
  play: async ({ canvas, userEvent }) => {
    const group = canvas.getByRole("radiogroup", { name: "モード" });
    await expect(group).toBeInTheDocument();
    for (const radio of canvas.getAllByRole("radio")) {
      await expect(radio).toHaveAttribute("aria-invalid", "true");
      await expect(radio).toHaveAccessibleDescription(expect.stringContaining("モードを選んでください"));
    }
    await userEvent.keyboard("{Tab}");
    await userEvent.keyboard("{ArrowDown}");
    await expect(canvas.getByRole("radio", { name: /live/ })).toBeChecked();
  },
};

export const RadioWithErrorDark: Story = { ...RadioWithError, globals: { theme: "dark" } };

// 部品の寸法が意図どおり (span は content-box なので、border 分が足されない)
export const Dimensions: Story = {
  render: () => (
    <div className="ui:flex ui:flex-col ui:gap-3">
      <Checkbox label="読み取り" />
      <RadioGroup label="モード" options={modes} />
      <Switch label="有効にする" description="無効にするとキーは使えません。" />
    </div>
  ),
  play: async ({ canvas }) => {
    const size = (el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      return [r.width, r.height];
    };
    await expect(size(canvas.getByRole("checkbox", { name: "読み取り" }))).toEqual([16, 16]);
    for (const radio of canvas.getAllByRole("radio")) await expect(size(radio)).toEqual([16, 16]);
    const sw = canvas.getByRole("switch", { name: "有効にする" });
    await expect(size(sw)).toEqual([36, 20]);
    // 補足文の字下げ = スイッチの幅 + gap (8px)
    const desc = canvas.getByText("無効にするとキーは使えません。");
    await expect(getComputedStyle(desc).paddingLeft).toBe("44px");
  },
};

export const SwitchDisabled: Story = {
  render: () => <Switch label="有効にする" description="無効にするとキーは使えません。" disabled />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("switch", { name: "有効にする" })).toHaveAttribute("aria-disabled", "true");
  },
};

export const ClassNameOnFrame: Story = {
  render: () => (
    <>
      <Switch label="S" className="outer-s" />
      <Checkbox label="C" className="outer-c" />
      <Textarea label="T" className="outer-t" />
    </>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("switch", { name: "S" }).closest(".outer-s")).not.toBeNull();
    await expect(canvas.getByRole("checkbox", { name: "C" }).closest(".outer-c")).not.toBeNull();
    await expect(canvas.getByLabelText("T").closest(".outer-t")).not.toBeNull();
  },
};

export const TextareaError: Story = {
  render: () => <Textarea label="メモ" defaultValue={"あ".repeat(201)} error="メモは 200 文字以内で入力してください" />,
  play: async ({ canvas }) => {
    const t = canvas.getByLabelText("メモ");
    await expect(t).toHaveAttribute("aria-invalid", "true");
    await expect(t).toHaveAccessibleDescription("メモは 200 文字以内で入力してください");
  },
};

// 利用側の id / aria-describedby を渡しても、ラベルと補足・エラーの結びつきが消えない。ref は textarea に届く
export const TextareaPassThrough: Story = {
  render: () => {
    const ref = createRef<HTMLTextAreaElement>();
    return (
      <>
        <Textarea
          ref={ref}
          id="memo-id"
          aria-describedby="extra"
          label="メモ"
          description="補足文"
          error="エラー文"
          onValueChange={(v) => {
            document.body.dataset.memo = v;
          }}
        />
        <p id="extra">追加の説明</p>
        <button type="button" onClick={() => ref.current?.focus()}>
          focus
        </button>
      </>
    );
  },
  play: async ({ canvas, userEvent }) => {
    const t = canvas.getByRole("textbox", { name: "メモ" });
    await expect(t).toHaveAttribute("aria-invalid", "true");
    await expect(t).toHaveAccessibleDescription(expect.stringContaining("エラー文"));
    await expect(t).toHaveAccessibleDescription(expect.stringContaining("補足文"));
    await userEvent.type(t, "x");
    await expect(document.body.dataset.memo).toBe("x");
    await userEvent.click(canvas.getByRole("button", { name: "focus" }));
    await expect(t).toHaveFocus();
  },
};

export const TextareaErrorDark: Story = { ...TextareaError, globals: { theme: "dark" } };

// 「すべて選択」はグループの外に置き、利用側で制御する (一部選択で mixed、クリックで全選択/全解除)
export const SelectAll: Story = {
  render: () => {
    const all = ["read", "write", "admin"];
    const [value, setValue] = useState<string[]>(["read"]);
    return (
      <div className="ui:flex ui:flex-col ui:gap-2">
        <Checkbox
          label="すべて選択"
          checked={value.length === all.length}
          indeterminate={value.length > 0 && value.length < all.length}
          onCheckedChange={(c) => setValue(c ? all : [])}
        />
        <CheckboxGroup label="権限" value={value} onValueChange={setValue}>
          <Checkbox value="read" label="読み取り" />
          <Checkbox value="write" label="書き込み" />
          <Checkbox value="admin" label="管理" />
        </CheckboxGroup>
      </div>
    );
  },
  play: async ({ canvas, userEvent }) => {
    const parent = canvas.getByRole("checkbox", { name: "すべて選択" });
    await expect(parent).toHaveAttribute("aria-checked", "mixed");
    await userEvent.click(parent);
    await expect(parent).toBeChecked();
    for (const c of canvas.getAllByRole("checkbox", { name: /読み取り|書き込み|管理/ })) await expect(c).toBeChecked();
    await userEvent.click(parent);
    await expect(parent).not.toBeChecked();
    await userEvent.click(canvas.getByRole("checkbox", { name: "書き込み" }));
    await expect(parent).toHaveAttribute("aria-checked", "mixed");
  },
};

export const SelectAllDark: Story = { ...SelectAll, globals: { theme: "dark" } };

export const SingleErrors: Story = {
  render: () => (
    <>
      <Checkbox label="同意する" error="同意が必要です" />
      <Switch label="有効にする" error="有効にできません" />
    </>
  ),
  play: async ({ canvas }) => {
    const c = canvas.getByRole("checkbox", { name: "同意する" });
    await expect(c).toHaveAttribute("aria-invalid", "true");
    await expect(c).toHaveAccessibleDescription("同意が必要です");
    await expect(canvas.getByRole("switch", { name: "有効にする" })).toHaveAccessibleDescription("有効にできません");
  },
};

export const SingleErrorsDark: Story = { ...SingleErrors, globals: { theme: "dark" } };

// 無効な見出しは薄くする (WCAG の無効な部品の例外)。axe は div の見出しの薄さを拾うので、この story だけ color-contrast の規則を切る (ほかの規則は検査する)
export const GroupDisabled: Story = {
  parameters: { a11y: { config: { rules: [{ id: "color-contrast", enabled: false }] } } },
  render: () => (
    <CheckboxGroup label="権限" disabled>
      <Checkbox value="read" label="読み取り" />
    </CheckboxGroup>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("checkbox", { name: "読み取り" })).toHaveAttribute("aria-disabled", "true");
    await expect(canvas.getByText("権限")).toHaveAttribute("data-disabled");
  },
};
