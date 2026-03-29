import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { useAccountStore } from "@/store/accountStore";

// ─── Mocks ────────────────────────────────────────────────────────────────────
vi.mock("@/api/transfers", () => ({
  getAccount: vi.fn(),
  getTransfers: vi.fn(),
  createTransfer: vi.fn(),
  updateBalance: vi.fn(),
}));

import {
  getAccount,
  getTransfers,
  createTransfer,
  updateBalance,
} from "@/api/transfers";

// ─── Helpers ──────────────────────────────────────────────────────────────────
const mockGetAccount = vi.mocked(getAccount);
const mockGetTransfers = vi.mocked(getTransfers);
const mockCreateTransfer = vi.mocked(createTransfer);
const mockUpdateBalance = vi.mocked(updateBalance);

const INITIAL_BALANCE = 5000;

beforeEach(() => {
  vi.clearAllMocks();
  useAccountStore.setState({
    balance: INITIAL_BALANCE,
    transfers: [],
    isLoading: false,
    error: null,
  });
});

// ─── fetchBalance ─────────────────────────────────────────────────────────────
describe("accountStore — fetchBalance", () => {
  it("updates balance from API on success", async () => {
    mockGetAccount.mockResolvedValueOnce({ id: "1", balance: 9999 });
    await useAccountStore.getState().fetchBalance();
    expect(useAccountStore.getState().balance).toBe(9999);
    expect(useAccountStore.getState().isLoading).toBe(false);
  });

  it("keeps existing balance when API fails", async () => {
    mockGetAccount.mockRejectedValueOnce(new Error("Network error"));
    await useAccountStore.getState().fetchBalance();
    expect(useAccountStore.getState().balance).toBe(INITIAL_BALANCE);
    expect(useAccountStore.getState().isLoading).toBe(false);
  });
});

// ─── fetchTransfers ───────────────────────────────────────────────────────────
describe("accountStore — fetchTransfers", () => {
  it("populates transfers list from API", async () => {
    const mockTransfers = [
      { id: "1", recipient: "Alice", amount: 100, description: "Rent", date: "2026-03-01", status: "Completed" as const },
    ];
    mockGetTransfers.mockResolvedValueOnce(mockTransfers);
    await useAccountStore.getState().fetchTransfers();
    expect(useAccountStore.getState().transfers).toEqual(mockTransfers);
  });

  it("keeps existing transfers when API fails", async () => {
    const existing = [
      { id: "x", recipient: "Bob", amount: 50, description: "Loan", date: "2026-03-01", status: "Completed" as const },
    ];
    useAccountStore.setState({ transfers: existing });
    mockGetTransfers.mockRejectedValueOnce(new Error("timeout"));
    await useAccountStore.getState().fetchTransfers();
    expect(useAccountStore.getState().transfers).toEqual(existing);
  });
});

// ─── submitTransfer ───────────────────────────────────────────────────────────
describe("accountStore — submitTransfer", () => {
  const newTransfer = {
    id: "new-1",
    recipient: "Carlos",
    amount: 200,
    description: "Invoice payment",
    date: "2026-03-29",
    status: "Completed" as const,
  };

  beforeEach(() => {
    mockCreateTransfer.mockResolvedValue(newTransfer);
    mockUpdateBalance.mockResolvedValue({ id: "1", balance: INITIAL_BALANCE - 200 });
  });

  it("deducts the amount from balance", async () => {
    await useAccountStore.getState().submitTransfer({
      recipient: "Carlos",
      amount: 200,
      description: "Invoice payment",
    });
    expect(useAccountStore.getState().balance).toBe(INITIAL_BALANCE - 200);
  });

  it("prepends the new transfer to the list", async () => {
    await useAccountStore.getState().submitTransfer({
      recipient: "Carlos",
      amount: 200,
      description: "Invoice payment",
    });
    const { transfers } = useAccountStore.getState();
    expect(transfers[0]).toEqual(newTransfer);
  });

  it("calls createTransfer with correct payload", async () => {
    await useAccountStore.getState().submitTransfer({
      recipient: "Carlos",
      amount: 200,
      description: "Invoice payment",
    });
    expect(mockCreateTransfer).toHaveBeenCalledWith(
      expect.objectContaining({
        recipient: "Carlos",
        amount: 200,
        description: "Invoice payment",
        status: "Completed",
      })
    );
  });

  it("calls updateBalance with new balance value", async () => {
    await useAccountStore.getState().submitTransfer({
      recipient: "Carlos",
      amount: 200,
      description: "Invoice payment",
    });
    expect(mockUpdateBalance).toHaveBeenCalledWith(INITIAL_BALANCE - 200);
  });

  it("throws and sets error when balance is insufficient", async () => {
    await expect(
      useAccountStore.getState().submitTransfer({
        recipient: "Casino",
        amount: 99999,
        description: "Big bet",
      })
    ).rejects.toThrow("Insufficient balance.");
    expect(useAccountStore.getState().error).toBe("Insufficient balance.");
    expect(useAccountStore.getState().balance).toBe(INITIAL_BALANCE);
    expect(mockCreateTransfer).not.toHaveBeenCalled();
  });

  it("handles floating point correctly (2 decimal places)", async () => {
    useAccountStore.setState({ balance: 100.1 });
    mockUpdateBalance.mockResolvedValue({ id: "1", balance: 100.1 - 0.2 });
    await useAccountStore.getState().submitTransfer({
      recipient: "Test",
      amount: 0.2,
      description: "Precision test",
    });
    expect(useAccountStore.getState().balance).toBe(99.9);
  });
});

afterEach(() => {
  vi.restoreAllMocks();
});
