// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LinksForm } from "./links-form";

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("../actions", () => ({
  saveLinksAction: vi.fn(async () => ({})),
}));

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

describe("Onboarding Step 4 · LinksForm", () => {
  it("disables Continue until at least 1 link is ready and updates counter + ready UI", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <LinksForm slug="meu-negocio" initialLinks={[]} />,
    );

    const submitBtn = screen.getByRole("button", { name: "Continuar" });
    expect(submitBtn).toBeDisabled();

    const counter = screen.getByText("0 de 5 no Grátis");
    expect(counter.className).toContain("bg-negative-soft");
    expect(counter.className).toContain("text-negative");
    expect(
      screen.queryByLabelText("Link pronto para exibir"),
    ).not.toBeInTheDocument();

    // 1. WhatsApp: 2-digit DDD + 9 digits + button label
    const whatsappTitle = screen.getByLabelText(
      "Texto do botão (Digite o texto do botão (ex.: Chamar no WhatsApp))",
    );
    await user.type(whatsappTitle, "Chamar no WhatsApp");
    const whatsappInput = screen.getByLabelText("Telefone do WhatsApp com DDD");
    await user.type(whatsappInput, "11999998888");
    expect(whatsappInput).toHaveValue("(11) 99999-8888");
    expect(screen.getByText("wa.me/5511999998888")).toBeInTheDocument();
    expect(screen.getAllByLabelText("Link pronto para exibir")).toHaveLength(1);

    const activeSubmit = screen.getByRole("button", {
      name: "Continuar com 1 link",
    });
    expect(activeSubmit).not.toBeDisabled();

    const counter1 = screen.getByText("1 de 5 no Grátis");
    expect(counter1.className).toContain("bg-positive-soft");
    expect(counter1.className).toContain("text-positive");

    // 2. Instagram: handle without @ + button label
    const igTitle = screen.getByLabelText(
      "Texto do botão (Digite o texto do botão (ex.: Seguir no Instagram))",
    );
    await user.type(igTitle, "Instagram");
    const igInput = screen.getByLabelText("Perfil ou link de Instagram");
    await user.type(igInput, "padariadoze");
    expect(screen.getByText("instagram.com/padariadoze")).toBeInTheDocument();
    expect(screen.getByText("2 de 5 no Grátis")).toBeInTheDocument();

    // 3. Site ou YouTube + button label
    const siteTitle = screen.getByLabelText(
      "Texto do botão (Digite o texto do botão (ex.: Meu canal / Loja oficial))",
    );
    await user.type(siteTitle, "Site oficial");
    const siteInput = screen.getByLabelText("Endereço de Site oficial");
    await user.type(siteInput, "padariadoze.com.br");
    expect(screen.getByText("padariadoze.com.br")).toBeInTheDocument();
    expect(screen.getByText("3 de 5 no Grátis")).toBeInTheDocument();
    expect(screen.getAllByLabelText("Link pronto para exibir")).toHaveLength(3);

    const hidden = container.querySelector<HTMLInputElement>(
      'input[name="links"]',
    );
    expect(hidden).not.toBeNull();
    const payload = JSON.parse(hidden!.value) as { url: string }[];
    expect(payload.map((l) => l.url)).toEqual([
      "https://wa.me/5511999998888",
      "https://instagram.com/padariadoze",
      "https://padariadoze.com.br/",
    ]);
  });

  it("supports landline (10 digits), 0800 (11 digits) and 12-digit numbers in WhatsApp", async () => {
    const user = userEvent.setup();
    render(<LinksForm slug="loja-teste" initialLinks={[]} />);

    const whatsappTitle = screen.getByLabelText(
      "Texto do botão (Digite o texto do botão (ex.: Chamar no WhatsApp))",
    );
    await user.type(whatsappTitle, "WhatsApp");
    const whatsappInput = screen.getByLabelText("Telefone do WhatsApp com DDD");

    await user.type(whatsappInput, "1133334444");
    expect(whatsappInput).toHaveValue("(11) 3333-4444");
    expect(screen.getByText("wa.me/551133334444")).toBeInTheDocument();

    await user.clear(whatsappInput);
    await user.type(whatsappInput, "08001234567");
    expect(whatsappInput).toHaveValue("0800 123 4567");
    expect(screen.getByText("wa.me/5508001234567")).toBeInTheDocument();

    await user.clear(whatsappInput);
    await user.type(whatsappInput, "119999988880999");
    expect(whatsappInput).toHaveValue("(11) 99999-88880");
    expect(screen.getByText("wa.me/55119999988880")).toBeInTheDocument();
  });
});
