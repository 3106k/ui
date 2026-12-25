import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { expect, screen, waitFor } from "storybook/test";
import { Alert } from "../alert/Alert";
import { AppShell } from "../app-shell/AppShell";
import { Button } from "../button/Button";
import { Combobox } from "../combobox/Combobox";
import { CopyField } from "../copy-field/CopyField";
import { Breadcrumbs, BreadcrumbsItem, Header } from "../header/Header";
import { NumberField } from "../number-field/NumberField";
import { Pagination, PaginationItem } from "../pagination/Pagination";
import { Popover } from "../popover/Popover";
import { Meter, Progress } from "../progress/Progress";
import { Sidebar, SidebarGroup, SidebarItem } from "../sidebar/Sidebar";
import { Spinner } from "../spinner/Spinner";
import { ToastProvider, useToast } from "../toast/Toast";
import type { UIMessagesOverride } from "./messages";
import { type UILocale, UIProvider } from "./UIProvider";

const meta: Meta = { title: "i18n/UIProvider" };
export default meta;
type Story = StoryObj<typeof meta>;
type Ctx = Parameters<NonNullable<Story["play"]>>[0];

const options = [
  { value: "jp", label: "Japan" },
  { value: "us", label: "United States" },
];

function ToastButton({ label }: { label: string }) {
  const toast = useToast();
  return (
    <Button variant="secondary" onClick={() => toast.success("Saved")}>
      {label}
    </Button>
  );
}

// 代表的な部品を並べた画面。部品の props は渡さず、文言は全部 Provider から来る
function Screen({
  locale,
  messages,
  provider = true,
  spinnerLabel,
}: {
  locale?: UILocale;
  messages?: UIMessagesOverride;
  provider?: boolean;
  spinnerLabel?: string;
}) {
  const body = (
    <ToastProvider>
      <div className="ui:flex ui:max-w-md ui:flex-col ui:gap-4">
        <ToastButton label="toast" />
        <Combobox label="Region" options={options} />
        <NumberField label="Seats" defaultValue={3} />
        <Pagination>
          <PaginationItem current>1</PaginationItem>
        </Pagination>
        <Progress label="Export" value={null} />
        <Meter label="Usage" value={42} />
        <Spinner label={spinnerLabel} />
        <Alert tone="danger">Failed</Alert>
      </div>
    </ToastProvider>
  );
  return provider ? (
    <UIProvider locale={locale} messages={messages}>
      {body}
    </UIProvider>
  ) : (
    body
  );
}

// 開くトランジションが終わる (data-starting-style が外れ opacity 1) まで待つ。a11y 検査は play の後に走る
async function settleToast() {
  const title = await screen.findByRole("heading", { name: "Saved" });
  const root = title.closest("[role]") ?? title;
  await waitFor(() => {
    expect(root).not.toHaveAttribute("data-starting-style");
    expect(getComputedStyle(root).opacity).toBe("1");
  });
}

async function checkEnglish({ canvas, userEvent }: Pick<Ctx, "canvas" | "userEvent">) {
  await expect(canvas.getByRole("button", { name: "Decrease" })).toBeInTheDocument();
  await expect(canvas.getByRole("button", { name: "Increase" })).toBeInTheDocument();
  await expect(canvas.getByRole("textbox", { name: "Seats" })).toHaveAttribute("aria-roledescription", "Number");
  await expect(canvas.getByRole("navigation", { name: "Pagination" })).toBeInTheDocument();
  await expect(canvas.getByRole("progressbar", { name: "Export" })).toHaveAttribute("aria-valuetext", "In progress");
  await expect(canvas.getByRole("status")).toHaveTextContent("Loading");
  await expect(canvas.getByText(/Error:/)).toBeInTheDocument();
  await userEvent.click(canvas.getByRole("button", { name: "toast" }));
  await settleToast();
  await expect(screen.getByRole("region", { name: "Notifications" })).toBeInTheDocument();
  await expect(screen.getByLabelText("Close")).toBeInTheDocument();
}

// locale="en": 部品の名前が英語になる
export const English: Story = {
  render: () => <Screen locale="en" />,
  play: async (ctx) => {
    const { canvas, userEvent } = ctx;
    await expect(canvas.getByRole("button", { name: "Show options for Region" })).toBeInTheDocument();
    // 候補が無いとき
    await userEvent.type(canvas.getByRole("combobox", { name: "Region" }), "zzz");
    await expect(await screen.findByText("No matching options")).toBeInTheDocument();
    await userEvent.clear(canvas.getByRole("combobox", { name: "Region" }));
    await userEvent.keyboard("{Escape}");
    await checkEnglish(ctx);
  },
};

export const EnglishDark: Story = { ...English, globals: { theme: "dark" } };

function MobileShell({ locale }: { locale?: UILocale }) {
  return (
    <UIProvider locale={locale}>
      <AppShell
        sidebar={
          <Sidebar>
            <SidebarGroup>
              <SidebarItem href="#a" current>
                Dashboard
              </SidebarItem>
            </SidebarGroup>
          </Sidebar>
        }
        header={
          <Header
            breadcrumbs={
              <Breadcrumbs>
                <BreadcrumbsItem current>Home</BreadcrumbsItem>
              </Breadcrumbs>
            }
          />
        }
      >
        Body
      </AppShell>
    </UIProvider>
  );
}

// AppShell のメニュー (狭い幅)
export const EnglishAppShell: Story = {
  globals: { viewport: { value: "mobile1", isRotated: false } },
  parameters: { layout: "fullscreen" },
  render: () => <MobileShell locale="en" />,
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole("navigation", { name: "Breadcrumb" })).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Open menu" }));
    const drawer = await screen.findByRole("dialog", { name: "Menu" });
    await waitFor(() => {
      expect(drawer).not.toHaveAttribute("data-starting-style");
      expect(drawer.getBoundingClientRect().left).toBe(0);
    });
    await expect(screen.getByRole("navigation", { name: "Main" })).toBeInTheDocument();
  },
};

// Provider が無い: 今までどおり日本語
export const WithoutProvider: Story = {
  render: () => <Screen provider={false} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Regionの候補を開く" })).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "減らす" })).toBeInTheDocument();
    await expect(canvas.getByRole("navigation", { name: "ページ送り" })).toBeInTheDocument();
    await expect(canvas.getByRole("progressbar", { name: "Export" })).toHaveAttribute("aria-valuetext", "処理中");
    await expect(canvas.getByRole("status")).toHaveTextContent("読み込み中");
  },
};

// locale を指定しない Provider も日本語
export const ProviderDefaultsToJapanese: Story = {
  render: () => <Screen />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("navigation", { name: "ページ送り" })).toBeInTheDocument();
  },
};

// messages は locale の辞書の上に重なる (一部だけ上書き。ほかは辞書のまま)
export const PartialOverride: Story = {
  render: () => (
    <Screen
      locale="en"
      messages={{ pagination: { label: "Pages" }, toast: { close: "Dismiss" }, spinner: { loading: "Wait" } }}
    />
  ),
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole("navigation", { name: "Pages" })).toBeInTheDocument();
    await expect(canvas.getByRole("status")).toHaveTextContent("Wait");
    // 上書きしていないキーは en のまま
    await expect(canvas.getByRole("button", { name: "Increase" })).toBeInTheDocument();
    await expect(canvas.getByRole("progressbar", { name: "Export" })).toHaveAttribute("aria-valuetext", "In progress");
    await userEvent.click(canvas.getByRole("button", { name: "toast" }));
    await settleToast();
    await expect(screen.getByLabelText("Dismiss")).toBeInTheDocument();
    // 上書きしていないグループは en のまま (toast.viewport)
    await expect(screen.getByRole("region", { name: "Notifications" })).toBeInTheDocument();
  },
};

// ja の辞書に重ねる (locale 省略)
export const OverrideOnJapanese: Story = {
  render: () => <Screen messages={{ combobox: { trigger: "{label}を開く" } }} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Regionを開く" })).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "減らす" })).toBeInTheDocument();
  },
};

// 部品の props が最優先 (Provider の messages / locale より)
function PropsWin() {
  const toast = useToast();
  return (
    <div className="ui:flex ui:max-w-md ui:flex-col ui:gap-4">
      <Button onClick={() => toast.success("Saved")}>toast</Button>
      <Spinner label="Prop" />
      <Progress label="Export" value={null} indeterminateLabel="Prop wait" />
      <NumberField label="Seats" defaultValue={1234.5} roleDescriptionLabel="Prop number" locale="de" />
    </div>
  );
}
export const PropWins: Story = {
  render: () => (
    <UIProvider
      locale="en"
      messages={{
        spinner: { loading: "Provider" },
        progress: { indeterminate: "Provider" },
        numberField: { roleDescription: "Provider" },
        toast: { viewport: "Provider", close: "Provider" },
      }}
    >
      <ToastProvider viewportLabel="Prop viewport" closeLabel="Prop close">
        <PropsWin />
      </ToastProvider>
    </UIProvider>
  ),
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent("Prop");
    await expect(canvas.getByRole("progressbar", { name: "Export" })).toHaveAttribute("aria-valuetext", "Prop wait");
    const input = canvas.getByRole("textbox", { name: "Seats" });
    await expect(input).toHaveAttribute("aria-roledescription", "Prop number");
    // 部品の locale (de) が Provider の locale (en) より優先
    await expect(input).toHaveValue("1.234,5");
    await userEvent.click(canvas.getByRole("button", { name: "toast" }));
    await settleToast();
    await expect(screen.getByRole("region", { name: "Prop viewport" })).toBeInTheDocument();
    await expect(screen.getByLabelText("Prop close")).toBeInTheDocument();
  },
};

// "en-US" は言語部分で en の辞書が選ばれる (大文字小文字・区切りの違いも)
export const RegionalLocale: Story = {
  render: () => (
    <UIProvider locale="EN_us">
      <Pagination>
        <PaginationItem current>1</PaginationItem>
      </Pagination>
    </UIProvider>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("navigation", { name: "Pagination" })).toBeInTheDocument();
  },
};

// 不正な locale でも落ちない (Intl には渡さず、辞書は ja)
export const InvalidLocale: Story = {
  render: () => (
    <div className="ui:flex ui:max-w-sm ui:flex-col ui:gap-4">
      {["", "not a locale!"].map((locale) => (
        <UIProvider key={locale} locale={locale}>
          <NumberField label={`Amount ${locale.length}`} defaultValue={1234.5} />
          <Progress label={`Rows ${locale.length}`} value={null} />
        </UIProvider>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: "Amount 0" })).toBeInTheDocument();
    await expect(canvas.getAllByRole("button", { name: "減らす" })).toHaveLength(2);
    await expect(canvas.getByRole("progressbar", { name: "Rows 0" })).toHaveAttribute("aria-valuetext", "処理中");
  },
};

// messages の undefined は無視され、辞書の値が残る
export const UndefinedKeepsDictionary: Story = {
  render: () => (
    <UIProvider locale="en" messages={{ spinner: { loading: undefined }, popover: { close: undefined } }}>
      <Spinner />
    </UIProvider>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent("Loading");
  },
};

// 入れ子: locale を省くと親を引き継ぎ、messages は親の解決済みの上に重なる。locale を指定すると辞書に戻る
export const Nested: Story = {
  render: () => (
    <UIProvider locale="en" messages={{ spinner: { loading: "Wait" } }}>
      <UIProvider messages={{ pagination: { label: "Pages" } }}>
        <div className="ui:flex ui:max-w-sm ui:flex-col ui:gap-4">
          <Spinner />
          <Pagination>
            <PaginationItem current>1</PaginationItem>
          </Pagination>
          <NumberField label="Seats" defaultValue={1} />
        </div>
      </UIProvider>
      <UIProvider locale="ja">
        <Spinner />
      </UIProvider>
    </UIProvider>
  ),
  play: async ({ canvas }) => {
    const [first, second] = canvas.getAllByRole("status");
    await expect(first).toHaveTextContent("Wait");
    await expect(canvas.getByRole("navigation", { name: "Pages" })).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "Increase" })).toBeInTheDocument();
    await expect(second).toHaveTextContent("読み込み中");
  },
};

// locale を指定しない Provider は Intl に locale を渡さない (数値整形はブラウザの既定のまま)。文言だけ差し替える
export const MessagesOnlyKeepsBrowserNumberFormat: Story = {
  render: () => (
    <UIProvider messages={{ numberField: { increment: "Plus" } }}>
      <NumberField label="Seats" defaultValue={1234.5} />
    </UIProvider>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Plus" })).toBeInTheDocument();
    const expected = new Intl.NumberFormat(undefined, { maximumFractionDigits: 3 }).format(1234.5);
    await expect(canvas.getByRole("textbox", { name: "Seats" })).toHaveValue(expected);
  },
};

// Popover の close と、label が文字列でない Combobox の開くボタン (en)
export const EnglishPopoverAndUnlabeledCombobox: Story = {
  render: () => (
    <UIProvider locale="en">
      <div className="ui:flex ui:max-w-sm ui:flex-col ui:gap-4">
        <Popover trigger={<Button variant="secondary">Details</Button>} title="Server">
          body
        </Popover>
        <Combobox label={<span>Region</span>} options={options} />
      </div>
    </UIProvider>
  ),
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole("button", { name: "Show options" })).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Details" }));
    const dialog = await screen.findByRole("dialog", { name: "Server" });
    await waitFor(() => {
      expect(dialog).not.toHaveAttribute("data-starting-style");
      expect(getComputedStyle(dialog).opacity).toBe("1");
    });
    await expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
  },
};

function Format({ children }: { children: ReactNode }) {
  return <div className="ui:flex ui:max-w-sm ui:flex-col ui:gap-4">{children}</div>;
}

// locale は Intl の数値整形にも渡る (de: 小数点がカンマ、桁区切りがドット)。辞書は無いので文言は ja
export const NumberFormatLocale: Story = {
  render: () => (
    <UIProvider locale="de">
      <Format>
        <NumberField label="Amount" defaultValue={1234.5} />
        <Progress label="Rows" value={1234.5} max={5000} format={{ minimumFractionDigits: 1 }} />
        <Meter label="Used" value={1234.5} max={5000} format={{ minimumFractionDigits: 1 }} />
      </Format>
    </UIProvider>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: "Amount" })).toHaveValue("1.234,5");
    await expect(canvas.getByRole("progressbar", { name: "Rows" })).toHaveAttribute("aria-valuetext", "1.234,5");
    await expect(canvas.getByRole("meter", { name: "Used" })).toHaveAttribute("aria-valuetext", "1.234,5");
    // 辞書の無い locale は ja
    await expect(canvas.getByRole("button", { name: "減らす" })).toBeInTheDocument();
  },
};

// コピーのボタンの文言が messages で差し替わる
export const CopyFieldMessages: Story = {
  render: () => (
    <UIProvider locale="en" messages={{ copyField: { copied: "Done!" } }}>
      <CopyField label="Key" value="abc" />
    </UIProvider>
  ),
  play: async ({ canvas, userEvent }) => {
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async () => {} } });
    await userEvent.click(canvas.getByRole("button", { name: "Copy Key" }));
    await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("Done!"));
  },
};
