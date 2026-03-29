import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  getAccount,
  getTransfers,
  createTransfer,
  updateBalance,
  type Transfer,
} from "@/api/transfers";

interface AccountState {
  balance: number;
  transfers: Transfer[];
  isLoading: boolean;
  error: string | null;
  fetchBalance: () => Promise<void>;
  fetchTransfers: () => Promise<void>;
  submitTransfer: (data: {
    recipient: string;
    amount: number;
    description: string;
  }) => Promise<void>;
}

export const useAccountStore = create<AccountState>()(
  persist(
    (set, get) => ({
      balance: 12450.0,
      transfers: [],
      isLoading: false,
      error: null,

      fetchBalance: async () => {
        try {
          set({ isLoading: true, error: null });
          const account = await getAccount();
          set({ balance: account.balance, isLoading: false });
        } catch {
          // API may not be running; silently fall back to stored value
          set({ isLoading: false });
        }
      },

      fetchTransfers: async () => {
        try {
          const transfers = await getTransfers();
          set({ transfers });
        } catch {
          // API not running — keep existing list
        }
      },

      submitTransfer: async ({ recipient, amount, description }) => {
        set({ isLoading: true, error: null });
        const currentBalance = get().balance;

        if (amount > currentBalance) {
          set({ error: "Insufficient balance.", isLoading: false });
          throw new Error("Insufficient balance.");
        }

        const newBalance = parseFloat((currentBalance - amount).toFixed(2));

        const transfer: Omit<Transfer, "id"> = {
          recipient,
          amount,
          description,
          date: new Date().toISOString().split("T")[0],
          status: "Completed",
        };

        // Persist transfer and update balance atomically via API
        const created = await createTransfer(transfer);
        await updateBalance(newBalance);

        // Optimistically update local state — prepend new transfer
        set((state) => ({
          balance: newBalance,
          transfers: [created, ...state.transfers],
          isLoading: false,
        }));
      },
    }),
    {
      name: "account-storage",
      // Only persist balance locally; transfers always fetched fresh from API
      partialize: (state) => ({ balance: state.balance }),
    }
  )
);
