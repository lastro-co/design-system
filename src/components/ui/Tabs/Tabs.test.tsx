import userEvent from "@testing-library/user-event";
import { SparklesIcon } from "@/components/icons.v2";
import { render, screen } from "@/tests/app-test-utils";
import { Tabs } from "./Tabs";

describe("Tabs", () => {
  const mockOnValueChange = jest.fn();
  const tabItems = [
    { value: "tab1", label: "Tab 1" },
    { value: "tab2", label: "Tab 2" },
    { value: "tab3", label: "Tab 3" },
  ];

  beforeEach(() => {
    mockOnValueChange.mockClear();
  });

  it("should render all tab items", () => {
    render(
      <Tabs items={tabItems} onValueChange={mockOnValueChange} value="tab1" />
    );

    expect(screen.getByText("Tab 1")).toBeVisible();
    expect(screen.getByText("Tab 2")).toBeVisible();
    expect(screen.getByText("Tab 3")).toBeVisible();
  });

  it("should highlight the active tab", () => {
    render(
      <Tabs items={tabItems} onValueChange={mockOnValueChange} value="tab2" />
    );

    const activeTab = screen.getByText("Tab 2");
    expect(activeTab).toHaveClass("text-purple-800");
  });

  it("should call onValueChange when clicking a tab", async () => {
    const user = userEvent.setup();
    render(
      <Tabs items={tabItems} onValueChange={mockOnValueChange} value="tab1" />
    );

    await user.click(screen.getByText("Tab 2"));
    expect(mockOnValueChange).toHaveBeenCalledWith("tab2");
  });

  it("should accept custom className", () => {
    const { container } = render(
      <Tabs
        className="custom-class"
        items={tabItems}
        onValueChange={mockOnValueChange}
        value="tab1"
      />
    );

    const tabsContainer = container.querySelector('[data-slot="tabs"]');
    expect(tabsContainer).toHaveClass("custom-class");
  });

  it("should show purple indicator on active tab", () => {
    const { container } = render(
      <Tabs items={tabItems} onValueChange={mockOnValueChange} value="tab1" />
    );

    const indicator = container.querySelector(".bg-purple-800");
    expect(indicator).toBeInTheDocument();
  });

  it("should render badge when provided on a tab item", () => {
    const itemsWithBadge = [
      { value: "users", label: "Usuários" },
      { value: "teams", label: "Equipes", badge: "NOVO" },
    ];

    render(
      <Tabs
        items={itemsWithBadge}
        onValueChange={mockOnValueChange}
        value="users"
      />
    );

    expect(screen.getByText("NOVO")).toBeVisible();
  });

  it("should not render badge when not provided", () => {
    render(
      <Tabs items={tabItems} onValueChange={mockOnValueChange} value="tab1" />
    );

    expect(screen.queryByText("NOVO")).not.toBeInTheDocument();
  });

  it("should render a string badge as the outlined pill", () => {
    render(
      <Tabs
        items={[{ value: "equipes", label: "Equipes", badge: "NOVO" }]}
        onValueChange={mockOnValueChange}
        value="equipes"
      />
    );

    const badge = screen.getByText("NOVO");
    expect(badge).toHaveAttribute("data-slot", "tab-badge");
    expect(badge).toHaveClass(
      "inline-flex",
      "items-center",
      "rounded-full",
      "border",
      "border-purple-800",
      "px-2",
      "font-semibold",
      "text-[10px]",
      "text-purple-800",
      "leading-5",
      "tracking-[0.1px]"
    );
    expect(badge.tagName).toBe("SPAN");
  });

  it("should render an object badge as the design system Badge", () => {
    render(
      <Tabs
        items={[
          {
            value: "error",
            label: "Com erro",
            badge: { text: "15", color: "red", isNumber: true },
          },
        ]}
        onValueChange={mockOnValueChange}
        value="error"
      />
    );

    const badge = screen.getByText("15");
    expect(badge).toHaveAttribute("data-slot", "badge");
    expect(badge).toHaveClass("bg-red-100", "text-red-700", "min-w-5");
  });

  it("should honor color and isNumber on an object badge", () => {
    render(
      <Tabs
        items={[
          {
            value: "equipes",
            label: "Equipes",
            badge: { text: "NOVO", color: "green", isNumber: false },
          },
        ]}
        onValueChange={mockOnValueChange}
        value="equipes"
      />
    );

    const badge = screen.getByText("NOVO");
    expect(badge).toHaveClass("bg-green-100", "text-green-700");
    expect(badge).not.toHaveClass("min-w-5");
  });

  it("should not wrap an object badge in the legacy outlined pill", () => {
    const { container } = render(
      <Tabs
        items={[
          {
            value: "error",
            label: "Com erro",
            badge: { text: "15", color: "red", isNumber: true },
          },
        ]}
        onValueChange={mockOnValueChange}
        value="error"
      />
    );

    expect(container.querySelector('[data-slot="tab-badge"]')).toBeNull();
    expect(screen.getByText("15").parentElement).toHaveAttribute(
      "data-slot",
      "tab"
    );
  });

  describe("icon", () => {
    const itemsWithIcon = [
      {
        value: "claude",
        label: "Claude",
        icon: <SparklesIcon data-testid="claude-icon" />,
      },
      {
        value: "chatgpt",
        label: "ChatGPT",
        icon: <img alt="ChatGPT" height={16} src="/chatgpt.png" width={16} />,
        badge: { text: "Conectado", color: "green" as const },
      },
      { value: "outros", label: "Outros agentes" },
    ];

    it("should render the icon before the label", () => {
      render(
        <Tabs
          items={itemsWithIcon}
          onValueChange={mockOnValueChange}
          value="claude"
        />
      );

      const tab = screen.getByRole("button", { name: "Claude" });
      const iconSlot = tab.firstElementChild;

      expect(iconSlot).toHaveAttribute("data-slot", "tab-icon");
      expect(iconSlot).toContainElement(screen.getByTestId("claude-icon"));
      expect(tab.firstChild).toBe(iconSlot);
      expect(iconSlot?.nextSibling).toHaveTextContent("Claude");
    });

    it("should hide the icon from assistive tech and keep the label as the accessible name", () => {
      render(
        <Tabs
          items={itemsWithIcon}
          onValueChange={mockOnValueChange}
          value="claude"
        />
      );

      const tab = screen.getByRole("button", { name: "ChatGPT Conectado" });

      expect(tab.firstElementChild).toHaveAttribute("aria-hidden", "true");
      expect(screen.queryByRole("img")).not.toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Claude" })).toBeVisible();
    });

    it("should keep the icon from shrinking and size an SVG to 16px", () => {
      render(
        <Tabs
          items={itemsWithIcon}
          onValueChange={mockOnValueChange}
          value="claude"
        />
      );

      expect(
        screen.getByRole("button", { name: "Claude" }).firstElementChild
      ).toHaveClass(
        "inline-flex",
        "shrink-0",
        "items-center",
        "[&_svg]:size-4"
      );
    });

    it("should render the icon, the label and the badge in that order", () => {
      render(
        <Tabs
          items={itemsWithIcon}
          onValueChange={mockOnValueChange}
          value="claude"
        />
      );

      const tab = screen.getByRole("button", { name: "ChatGPT Conectado" });
      const [iconSlot, badge] = Array.from(tab.children);

      expect(iconSlot).toHaveAttribute("data-slot", "tab-icon");
      expect(iconSlot.nextSibling).toHaveTextContent("ChatGPT");
      expect(badge).toHaveAttribute("data-slot", "badge");
      expect(badge).toHaveTextContent("Conectado");
    });

    it("should render a tab without icon exactly as before", () => {
      render(
        <Tabs
          items={itemsWithIcon}
          onValueChange={mockOnValueChange}
          value="claude"
        />
      );

      const tab = screen.getByRole("button", { name: "Outros agentes" });

      expect(tab.querySelector('[data-slot="tab-icon"]')).toBeNull();
      expect(tab.outerHTML).toBe(
        '<button class="relative flex cursor-pointer items-center gap-2 pb-2 font-medium text-base transition-colors text-gray-600 hover:text-gray-800" data-slot="tab" type="button">Outros agentes</button>'
      );
    });

    it("should keep the active styling and indicator on a tab with icon", () => {
      render(
        <Tabs
          items={itemsWithIcon}
          onValueChange={mockOnValueChange}
          value="claude"
        />
      );

      const tab = screen.getByRole("button", { name: "Claude" });

      expect(tab).toHaveClass("text-purple-800");
      expect(tab.lastElementChild).toHaveClass("bg-purple-800");
    });

    it("should select a tab when its icon is clicked", async () => {
      const user = userEvent.setup();
      render(
        <Tabs
          items={itemsWithIcon}
          onValueChange={mockOnValueChange}
          value="outros"
        />
      );

      await user.click(screen.getByTestId("claude-icon"));

      expect(mockOnValueChange).toHaveBeenCalledWith("claude");
    });

    it("should keep keyboard navigation between tabs with icons", async () => {
      const user = userEvent.setup();
      render(
        <Tabs
          items={itemsWithIcon}
          onValueChange={mockOnValueChange}
          value="claude"
        />
      );

      await user.tab();
      expect(screen.getByRole("button", { name: "Claude" })).toHaveFocus();

      await user.tab();
      expect(
        screen.getByRole("button", { name: "ChatGPT Conectado" })
      ).toHaveFocus();

      await user.keyboard("{Enter}");
      expect(mockOnValueChange).toHaveBeenCalledWith("chatgpt");

      await user.tab();
      expect(
        screen.getByRole("button", { name: "Outros agentes" })
      ).toHaveFocus();

      await user.keyboard(" ");
      expect(mockOnValueChange).toHaveBeenLastCalledWith("outros");
    });
  });
});
