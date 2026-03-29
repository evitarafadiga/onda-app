import { api } from "./client";

export interface Transfer {
  id?: string;
  recipient: string;
  /** Always stored as a positive number. Display layer applies sign. */
  amount: number;
  description: string;
  date: string;
  status: "Completed" | "Pending" | "Failed";
}

export interface Account {
  id: string;
  balance: number;
}

// --- Transfers ---
export const getTransfers = () =>
  api
    .get<Transfer[]>("/transfers", { params: { _sort: "-date" } })
    .then((r) => r.data);

export const createTransfer = (transfer: Omit<Transfer, "id">) =>
  api.post<Transfer>("/transfers", transfer).then((r) => r.data);

// --- Account / Balance ---
export const getAccount = () =>
  api.get<Account>("/account").then((r) => r.data);

export const updateBalance = (newBalance: number) =>
  api.patch<Account>("/account", { balance: newBalance }).then((r) => r.data);
