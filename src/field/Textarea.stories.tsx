import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Textarea } from "./Textarea";

const meta: Meta<typeof Textarea> = {
  component: Textarea,
  args: { label: "SQL" },
};
export default meta;
type Story = StoryObj<typeof meta>;

// rows が textarea に届く。既定は 3
export const Rows: Story = {
  render: (args) => (
    <div className="ui:flex ui:max-w-md ui:flex-col ui:gap-3">
      <Textarea {...args} rows={8} />
      <Textarea label="既定" />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: "SQL" })).toHaveAttribute("rows", "8");
    await expect(canvas.getByRole("textbox", { name: "既定" })).toHaveAttribute("rows", "3");
  },
};

// mono: SQL・JSON の入力用に等幅 (fonts.css の JetBrains Mono → ui-monospace)
export const Mono: Story = {
  args: { mono: true, defaultValue: "select * from orders\nwhere amount > 0;" },
  play: async ({ canvas }) => {
    const mono = getComputedStyle(canvas.getByRole("textbox", { name: "SQL" })).fontFamily;
    await expect(mono).toMatch(/JetBrains Mono|monospace/);
    await expect(mono).not.toMatch(/Inter/);
  },
};

export const Proportional: Story = {
  play: async ({ canvas }) => {
    await expect(getComputedStyle(canvas.getByRole("textbox", { name: "SQL" })).fontFamily).toMatch(/Inter/);
  },
};

export const Required: Story = {
  args: { required: true },
  play: async ({ canvas }) => {
    const t = canvas.getByRole("textbox", { name: "SQL" });
    await expect(t).toBeRequired();
    await expect(t).toHaveAttribute("aria-required", "true");
    await expect(canvas.getByText("*")).toHaveAttribute("aria-hidden", "true");
  },
};

export const MonoDark: Story = { ...Mono, globals: { theme: "dark" } };
