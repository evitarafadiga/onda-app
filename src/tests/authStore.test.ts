import { describe, it, expect, beforeEach, vi } from "vitest";
import { useAuthStore } from "@/store/authStore";

// ─── Mock the auth API ────────────────────────────────────────────────────────
vi.mock("@/api/auth", () => ({
  loginApi: vi.fn(),
  getMeApi: vi.fn(),
  registerApi: vi.fn(),
}));

import { loginApi, getMeApi } from "@/api/auth";

const mockLoginApi = vi.mocked(loginApi);
const mockGetMeApi = vi.mocked(getMeApi);

// ─── Reset store between tests ────────────────────────────────────────────────
beforeEach(() => {
  vi.clearAllMocks();
  useAuthStore.setState({ user: null, token: null, isAuthenticated: false });
});

// ─── Initial state ────────────────────────────────────────────────────────────
describe("authStore — initial state", () => {
  it("starts unauthenticated with no user or token", () => {
    const { user, token, isAuthenticated } = useAuthStore.getState();
    expect(user).toBeNull();
    expect(token).toBeNull();
    expect(isAuthenticated).toBe(false);
  });
});

// ─── login() ──────────────────────────────────────────────────────────────────
describe("authStore — login()", () => {
  const fakeResponse = {
    token: "eyJ.fake.jwt",
    user: { id: "1", email: "test@onda.com", name: "test" },
  };

  it("stores token and user on successful login", async () => {
    mockLoginApi.mockResolvedValueOnce(fakeResponse);
    await useAuthStore.getState().login("test@onda.com", "password123");

    const { token, user, isAuthenticated } = useAuthStore.getState();
    expect(isAuthenticated).toBe(true);
    expect(token).toBe("eyJ.fake.jwt");
    expect(user).toEqual(fakeResponse.user);
  });

  it("calls loginApi with correct email and password", async () => {
    mockLoginApi.mockResolvedValueOnce(fakeResponse);
    await useAuthStore.getState().login("alice@example.com", "secret123");
    expect(mockLoginApi).toHaveBeenCalledWith("alice@example.com", "secret123");
  });

  it("throws and does not update state when loginApi rejects", async () => {
    mockLoginApi.mockRejectedValueOnce({ response: { data: { message: "Invalid credentials." } } });
    await expect(
      useAuthStore.getState().login("bad@example.com", "wrong")
    ).rejects.toBeTruthy();

    const { isAuthenticated, token } = useAuthStore.getState();
    expect(isAuthenticated).toBe(false);
    expect(token).toBeNull();
  });
});

// ─── logout() ─────────────────────────────────────────────────────────────────
describe("authStore — logout()", () => {
  it("clears user, token, and isAuthenticated", async () => {
    useAuthStore.setState({
      user: { id: "1", email: "test@onda.com", name: "test" },
      token: "eyJ.fake.jwt",
      isAuthenticated: true,
    });

    useAuthStore.getState().logout();
    const { user, token, isAuthenticated } = useAuthStore.getState();
    expect(user).toBeNull();
    expect(token).toBeNull();
    expect(isAuthenticated).toBe(false);
  });
});

// ─── refreshUser() ────────────────────────────────────────────────────────────
describe("authStore — refreshUser()", () => {
  it("updates user from the server on success", async () => {
    const freshUser = { id: "1", email: "test@onda.com", name: "Updated Name" };
    mockGetMeApi.mockResolvedValueOnce(freshUser);

    await useAuthStore.getState().refreshUser();
    const { user, isAuthenticated } = useAuthStore.getState();
    expect(user).toEqual(freshUser);
    expect(isAuthenticated).toBe(true);
  });

  it("logs the user out if getMeApi rejects (expired token)", async () => {
    useAuthStore.setState({
      user: { id: "1", email: "test@onda.com", name: "test" },
      token: "expired.token",
      isAuthenticated: true,
    });

    mockGetMeApi.mockRejectedValueOnce(new Error("401 Unauthorized"));
    await useAuthStore.getState().refreshUser();

    const { user, token, isAuthenticated } = useAuthStore.getState();
    expect(user).toBeNull();
    expect(token).toBeNull();
    expect(isAuthenticated).toBe(false);
  });
});
