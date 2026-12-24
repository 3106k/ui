import type { Meta, StoryObj } from "@storybook/react-vite";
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
      <Checkbox label="すべて選択" indeterminate />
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
    await expect(canvas.getByRole("checkbox", { name: "すべて選択" })).toHaveAttribute("aria-checked", "mixed");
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
  },
};

export const GroupWithErrorDark: Story = { ...GroupWithError, globals: { theme: "dark" } };

export const RadioWithError: Story = {
  render: () => <RadioGroup label="モード" options={modes} error="モードを選んでください" />,
  play: async ({ canvas, userEvent }) => {
    const group = canvas.getByRole("radiogroup", { name: "モード" });
    await expect(group).toBeInTheDocument();
    await userEvent.keyboard("{Tab}");
    await userEvent.keyboard("{ArrowDown}");
    await expect(canvas.getByRole("radio", { name: /live/ })).toBeChecked();
  },
};

export const RadioWithErrorDark: Story = { ...RadioWithError, globals: { theme: "dark" } };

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

export const TextareaErrorDark: Story = { ...TextareaError, globals: { theme: "dark" } };
