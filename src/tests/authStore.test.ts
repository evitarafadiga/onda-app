import { describe, it, expect, beforeEach } from "vitest";
import { useAuthStore } from "@/store/authStore";

// Reset Zustand store between tests
beforeEach(() => {
  useAuthStore.setState({ user: null, isAuthenticated: false });
});

describe("authStore", () => {
  it("starts unauthenticated with no user", () => {
    const { user, isAuthenticated } = useAuthStore.getState();
    expect(user).toBeNull();
    expect(isAuthenticated).toBe(false);
  });

  it("login() sets user and marks authenticated", () => {
    useAuthStore.getState().login("john@example.com");
    const { user, isAuthenticated } = useAuthStore.getState();
    expect(isAuthenticated).toBe(true);
    expect(user).not.toBeNull();
    expect(user?.email).toBe("john@example.com");
  });

  it("login() derives name from email (part before @)", () => {
    useAuthStore.getState().login("alice@finance.io");
    const { user } = useAuthStore.getState();
    expect(user?.name).toBe("alice");
  });

  it("login() assigns a stable id", () => {
    useAuthStore.getState().login("test@test.com");
    const { user } = useAuthStore.getState();
    expect(user?.id).toBeDefined();
    expect(user?.id).toBeTruthy();
  });

  it("logout() clears user and sets authenticated to false", () => {
    useAuthStore.getState().login("john@example.com");
    useAuthStore.getState().logout();
    const { user, isAuthenticated } = useAuthStore.getState();
    expect(user).toBeNull();
    expect(isAuthenticated).toBe(false);
  });

  it("multiple login calls overwrite previous user", () => {
    useAuthStore.getState().login("first@example.com");
    useAuthStore.getState().login("second@example.com");
    const { user } = useAuthStore.getState();
    expect(user?.email).toBe("second@example.com");
  });
});
