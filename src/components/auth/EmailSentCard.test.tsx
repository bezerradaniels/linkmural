// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EmailSentCard } from "./EmailSentCard";

const mockSignInWithEmail = vi.fn();
const mockVerifyEmailOtp = vi.fn();

vi.mock("@/app/(site)/entrar/actions", () => ({
  signInWithEmail: (...args: unknown[]) => mockSignInWithEmail(...args),
  verifyEmailOtp: (...args: unknown[]) => mockVerifyEmailOtp(...args),
}));

afterEach(() => {
  cleanup();
  mockSignInWithEmail.mockReset();
  mockVerifyEmailOtp.mockReset();
});

describe("EmailSentCard", () => {
  it("allows requesting a new link and code directly from the card with cooldown feedback", async () => {
    mockSignInWithEmail.mockResolvedValue({
      status: "sent",
      email: "teste@exemplo.com",
    });
    const user = userEvent.setup();

    render(
      <EmailSentCard
        email="teste@exemplo.com"
        next="/onboarding/iniciar"
        description="Digite o código abaixo."
        onChangeEmail={() => {}}
      />,
    );

    const resendBtn = screen.getByRole("button", {
      name: "Pedir novo link",
    });
    await user.click(resendBtn);

    expect(mockSignInWithEmail).toHaveBeenCalledTimes(1);
    expect(
      await screen.findByText(
        "Novo link e código enviados. Use sempre o e-mail mais recente.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Reenviar em 60s/i }),
    ).toBeDisabled();
  });
});
