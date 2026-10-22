import { fireEvent, render, screen, waitFor, cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ navigate: vi.fn(), oauth: vi.fn(), getUser: vi.fn(), signIn: vi.fn(), toast: vi.fn() }));
vi.mock("@tanstack/react-router", () => ({ createFileRoute: () => (options: unknown) => options, useNavigate: () => mocks.navigate, Link: ({ children }: { children: React.ReactNode }) => <span>{children}</span> }));
vi.mock("@/integrations/lovable", () => ({ lovable: { auth: { signInWithOAuth: mocks.oauth } } }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: { getUser: mocks.getUser, signInWithPassword: mocks.signIn } } }));
vi.mock("sonner", () => ({ toast: { error: mocks.toast } }));
vi.mock("@/lib/billing", () => ({ useBillingEnabled: () => false }));
vi.mock("@/components/LanguageSwitcher", () => ({ LanguageSwitcher: () => null }));
import { AuthPage } from "@/routes/auth";

beforeEach(() => {
  vi.clearAllMocks();
  mocks.getUser.mockResolvedValue({ data: { user: null }, error: null });
});
afterEach(cleanup);

describe("Google sign-in alongside password sign-in", () => {
  it("uses managed Google login with the public auth return URL and verifies the session", async () => {
    mocks.oauth.mockResolvedValue({ redirected: false });
    render(<AuthPage />);
    await waitFor(() => expect(mocks.getUser).toHaveBeenCalledTimes(1));
    mocks.getUser.mockResolvedValue({ data: { user: { id: "teacher" } }, error: null });
    fireEvent.click(screen.getByRole("button", { name: "Continue with Google" }));
    await waitFor(() => expect(mocks.navigate).toHaveBeenCalledWith({ to: "/home", replace: true }));
    expect(mocks.oauth).toHaveBeenCalledWith("google", { redirect_uri: `${window.location.origin}/auth` });
  });

  it("does not enter the app when Google fails", async () => {
    mocks.oauth.mockResolvedValue({ error: new Error("cancelled") });
    render(<AuthPage />);
    fireEvent.click(screen.getByRole("button", { name: "Continue with Google" }));
    await waitFor(() => expect(mocks.toast).toHaveBeenCalled());
    expect(mocks.navigate).not.toHaveBeenCalled();
  });

  it("keeps email/password sign-in available", async () => {
    mocks.signIn.mockResolvedValue({ error: null });
    render(<AuthPage />);
    fireEvent.click(screen.getByRole("button", { name: /already have an account/i }));
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "teacher@example.com" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "test-password" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign in", exact: true }));
    await waitFor(() => expect(mocks.signIn).toHaveBeenCalledWith({ email: "teacher@example.com", password: "test-password" }));
    expect(mocks.navigate).toHaveBeenCalledWith({ to: "/home" });
  });
});