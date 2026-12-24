import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { TextLink } from "./TextLink";

const meta: Meta<typeof TextLink> = {
  component: TextLink,
  render: (args) => (
    <p className="ui:text-body ui:text-foreground">
      詳しくは <TextLink {...args} /> を参照してください。
    </p>
  ),
  args: { href: "/docs/keys", children: "API キーの管理" },
};
export default meta;
type Story = StoryObj<typeof meta>;

// primary 色・下線 (ブラウザ既定の青ではない)
export const Default: Story = {
  play: async ({ canvas }) => {
    const link = canvas.getByRole("link", { name: "API キーの管理" });
    await expect(link).toHaveAttribute("href", "/docs/keys");
    const style = getComputedStyle(link);
    await expect(style.textDecorationLine).toBe("underline");
    const probe = document.createElement("span");
    probe.style.color = "var(--ui-color-primary)";
    document.body.append(probe);
    await expect(style.color).toBe(getComputedStyle(probe).color);
    probe.remove();
    await expect(style.color).not.toBe("rgb(0, 0, 238)");
  },
};

// ルーターの Link などに差し替える
export const CustomRender: Story = {
  args: { href: undefined, render: (props) => <a {...props} href="/router-link" data-router="1" /> },
  play: async ({ canvas }) => {
    const link = canvas.getByRole("link", { name: "API キーの管理" });
    await expect(link).toHaveAttribute("data-router", "1");
    await expect(link).toHaveAttribute("href", "/router-link");
  },
};

export const DefaultDark: Story = { ...Default, globals: { theme: "dark" } };
