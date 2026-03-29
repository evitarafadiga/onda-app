import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { TransferForm } from "@/transfer/TransferForm";
import { useAccountStore } from "@/store/accountStore";

// ─── Mocks ────────────────────────────────────────────────────────────────────
const mockNavigate = vi.fn();

vi.mock("react-router-dom", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-router-dom")>();
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

// Bypass the 3s minimum loading delay so submission tests stay fast
vi.mock("@/hooks/useMinLoading", () => ({
  useMinLoading: () => ({
    isLoading: false,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    run: (fn: () => Promise<any>) => fn(),
  }),
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────
function renderForm() {
  return render(
    <MemoryRouter>
      <TransferForm />
    </MemoryRouter>
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  useAccountStore.setState({
    balance: 5000,
    transfers: [],
    isLoading: false,
    error: null,
    submitTransfer: vi.fn(),
    fetchBalance: vi.fn(),
    fetchTransfers: vi.fn(),
  });
});

// ─── Rendering ────────────────────────────────────────────────────────────────
describe("TransferForm — rendering", () => {
  it("renders recipient, amount, and description inputs", () => {
    renderForm();
    expect(screen.getByLabelText(/recipient/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/amount/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/description/i)).toBeInTheDocument();
  });

  it("displays the current balance", () => {
    renderForm();
    expect(screen.getByText(/12\.450,00|5\.000,00|5,000/i)).toBeInTheDocument();
  });

  it("renders the submit button", () => {
    renderForm();
    expect(screen.getByRole("button", { name: /send transfer/i })).toBeInTheDocument();
  });
});

// ─── Validation ───────────────────────────────────────────────────────────────
describe("TransferForm — validation", () => {
  it("shows validation error when recipient is too short", async () => {
    renderForm();
    await userEvent.click(screen.getByRole("button", { name: /send transfer/i }));
    await waitFor(() => {
      expect(screen.getByText(/recipient must be at least/i)).toBeInTheDocument();
    });
  });

  it("shows validation error when amount is empty", async () => {
    renderForm();
    await userEvent.type(screen.getByLabelText(/recipient/i), "Alice Smith");
    await userEvent.click(screen.getByRole("button", { name: /send transfer/i }));
    await waitFor(() => {
      expect(screen.getByText(/amount is required/i)).toBeInTheDocument();
    });
  });

  it("shows validation error when amount is zero or negative", async () => {
    renderForm();
    await userEvent.type(screen.getByLabelText(/recipient/i), "Alice Smith");
    await userEvent.type(screen.getByLabelText(/amount \(r\$\)/i), "0");
    await userEvent.type(screen.getByLabelText(/description/i), "Test");
    await userEvent.click(screen.getByRole("button", { name: /send transfer/i }));
    await waitFor(() => {
      expect(screen.getByText(/amount must be greater than zero/i)).toBeInTheDocument();
    });
  });

  it("shows validation error when description is missing", async () => {
    renderForm();
    await userEvent.type(screen.getByLabelText(/recipient/i), "Alice Smith");
    await userEvent.type(screen.getByLabelText(/amount \(r\$\)/i), "100");
    await userEvent.click(screen.getByRole("button", { name: /send transfer/i }));
    await waitFor(() => {
      expect(screen.getByText(/description is required/i)).toBeInTheDocument();
    });
  });
});

// ─── Submission ───────────────────────────────────────────────────────────────
// useMinLoading is mocked above to run immediately — no timer tricks needed
describe("TransferForm — submission", () => {
  it("calls submitTransfer with correct values on valid form", async () => {
    const mockSubmit = vi.fn().mockResolvedValue(undefined);
    useAccountStore.setState({ submitTransfer: mockSubmit });

    renderForm();
    await userEvent.type(screen.getByLabelText(/recipient/i), "João Silva");
    await userEvent.type(screen.getByLabelText(/amount \(r\$\)/i), "250");
    await userEvent.type(screen.getByLabelText(/description/i), "Rent payment");
    await userEvent.click(screen.getByRole("button", { name: /send transfer/i }));

    await waitFor(() => {
      expect(mockSubmit).toHaveBeenCalledWith({
        recipient: "João Silva",
        amount: 250,
        description: "Rent payment",
      });
    });
  });

  it("shows success message after successful transfer", async () => {
    const mockSubmit = vi.fn().mockResolvedValue(undefined);
    useAccountStore.setState({ submitTransfer: mockSubmit });

    renderForm();
    await userEvent.type(screen.getByLabelText(/recipient/i), "João Silva");
    await userEvent.type(screen.getByLabelText(/amount \(r\$\)/i), "250");
    await userEvent.type(screen.getByLabelText(/description/i), "Rent");
    await userEvent.click(screen.getByRole("button", { name: /send transfer/i }));

    await waitFor(() => {
      expect(screen.getByText(/transfer sent successfully/i)).toBeInTheDocument();
    });
  });

  it("shows API error message when submitTransfer rejects", async () => {
    const mockSubmit = vi.fn().mockRejectedValue(new Error("Insufficient balance."));
    useAccountStore.setState({ submitTransfer: mockSubmit });

    renderForm();
    await userEvent.type(screen.getByLabelText(/recipient/i), "João Silva");
    await userEvent.type(screen.getByLabelText(/amount \(r\$\)/i), "99999");
    await userEvent.type(screen.getByLabelText(/description/i), "Too much");
    await userEvent.click(screen.getByRole("button", { name: /send transfer/i }));

    await waitFor(() => {
      expect(screen.getByText(/insufficient balance/i)).toBeInTheDocument();
    });
  });

  it("accepts amounts with comma as decimal separator", async () => {
    const mockSubmit = vi.fn().mockResolvedValue(undefined);
    useAccountStore.setState({ submitTransfer: mockSubmit });

    renderForm();
    await userEvent.type(screen.getByLabelText(/recipient/i), "Maria");
    await userEvent.type(screen.getByLabelText(/amount \(r\$\)/i), "1,50");
    await userEvent.type(screen.getByLabelText(/description/i), "Coffee");
    await userEvent.click(screen.getByRole("button", { name: /send transfer/i }));

    await waitFor(() => {
      expect(mockSubmit).toHaveBeenCalledWith(
        expect.objectContaining({ amount: 1.5 })
      );
    });
  });
});

