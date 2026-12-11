import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import {
  BellIcon,
  BlocksIcon,
  HomeIcon,
  UsersIcon,
} from "@/components/icons.v2";
import { Tabs } from "./Tabs";

const meta: Meta<typeof Tabs> = {
  title: "Navegação/Tabs",
  component: Tabs,
  parameters: {
    jest: "Tabs.test.tsx",
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    items: {
      control: "object",
      description:
        "Array of tab items with value and label, plus an optional decorative icon (left of the label) and badge (right)",
    },
    value: {
      control: "text",
      description: "Currently selected tab value",
    },
    onValueChange: {
      action: "value changed",
      description: "Callback when tab selection changes",
    },
  },
};

export default meta;
type Story = StoryObj<typeof Tabs>;

const TabsWithState = (args: React.ComponentProps<typeof Tabs>) => {
  const [value, setValue] = useState(args.value || "tab1");
  return <Tabs {...args} onValueChange={setValue} value={value} />;
};

export const Default: Story = {
  render: TabsWithState,
  args: {
    items: [
      { value: "tab1", label: "Tab 1" },
      { value: "tab2", label: "Tab 2" },
      { value: "tab3", label: "Tab 3" },
    ],
    value: "tab1",
  },
};

export const TwoTabs: Story = {
  render: TabsWithState,
  args: {
    items: [
      { value: "compra", label: "Compra" },
      { value: "aluguel", label: "Aluguel" },
    ],
    value: "aluguel",
  },
};

export const ManyTabs: Story = {
  render: TabsWithState,
  args: {
    items: [
      { value: "home", label: "Home" },
      { value: "about", label: "About" },
      { value: "services", label: "Services" },
      { value: "portfolio", label: "Portfolio" },
      { value: "contact", label: "Contact" },
    ],
    value: "home",
  },
};

export const WithBadge: Story = {
  render: TabsWithState,
  args: {
    items: [
      { value: "usuarios", label: "Usuários" },
      { value: "equipes", label: "Equipes", badge: "NOVO" },
    ],
    value: "usuarios",
  },
};

export const WithBadgeVariants: Story = {
  render: TabsWithState,
  args: {
    items: [
      { value: "usuarios", label: "Usuários", badge: "NOVO" },
      {
        value: "equipes",
        label: "Equipes",
        badge: { text: "NOVO", color: "green", isNumber: false },
      },
      {
        value: "error",
        label: "Com erro",
        badge: { text: "15", color: "red", isNumber: true },
      },
    ],
    value: "usuarios",
  },
};

export const WithIcon: Story = {
  render: TabsWithState,
  args: {
    items: [
      { value: "inicio", label: "Início", icon: <HomeIcon /> },
      { value: "equipes", label: "Equipes", icon: <UsersIcon /> },
      { value: "alertas", label: "Alertas", icon: <BellIcon /> },
      { value: "outros", label: "Sem ícone" },
    ],
    value: "inicio",
  },
};

const PROVIDER_IMAGE_SIZE = 16;

const providerImage = (fill: string) => (
  <img
    alt=""
    height={PROVIDER_IMAGE_SIZE}
    src={`data:image/svg+xml,${encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><rect width="16" height="16" rx="4" fill="${fill}"/></svg>`
    )}`}
    width={PROVIDER_IMAGE_SIZE}
  />
);

export const WithIconAndBadge: Story = {
  render: TabsWithState,
  args: {
    items: [
      {
        value: "claude",
        label: "Claude",
        icon: providerImage("orange"),
        badge: { text: "Conectado", color: "green" },
      },
      {
        value: "chatgpt",
        label: "ChatGPT",
        icon: providerImage("teal"),
        badge: { text: "Não conectado", color: "gray" },
      },
      {
        value: "outros",
        label: "Outros agentes",
        icon: <BlocksIcon />,
        badge: { text: "Não conectado", color: "gray" },
      },
    ],
    value: "claude",
  },
};
