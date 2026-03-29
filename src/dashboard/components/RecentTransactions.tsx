import { useEffect } from "react";
import { useAccountStore } from "@/store/accountStore";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Spinner } from "@/components/ui/spinner";
import { useMinLoading } from "@/hooks/useMinLoading";
import type { Transfer } from "@/api/transfers";

function formatAmount(amount: number) {
  const abs = Math.abs(amount).toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  // All DB transfers are outgoing (debit) — show as negative
  return `-R$ ${abs}`;
}

function StatusBadge({ status }: { status: Transfer["status"] }) {
  const styles = {
    Completed: "bg-green-100 text-green-800",
    Pending: "bg-yellow-100 text-yellow-800",
    Failed: "bg-red-100 text-red-700",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${styles[status]}`}
    >
      {status}
    </span>
  );
}

export function RecentTransactions() {
  const { transfers, fetchTransfers } = useAccountStore();
  const { isLoading, run } = useMinLoading(3000);

  useEffect(() => {
    run(fetchTransfers);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // run only once on mount

  return (
    <Card className="col-span-1 lg:col-span-3">
      <CardHeader>
        <CardTitle>Recent Transactions</CardTitle>
        <CardDescription>
          {isLoading
            ? "Fetching your transactions…"
            : transfers.length > 0
            ? `${transfers.length} transaction${transfers.length > 1 ? "s" : ""} — sorted newest first.`
            : "No transactions yet. Make your first transfer!"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex flex-col items-center justify-center gap-3 py-12">
            <Spinner size="h-[28px] w-[28px]" label="Loading transactions…" />
            <p className="text-sm text-muted-foreground">Loading transactions…</p>
          </div>
        ) : transfers.length === 0 ? (
          <p className="text-sm text-muted-foreground py-6 text-center">
            Your transactions will appear here once the API is running.
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Recipient</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transfers.map((tx) => (
                <TableRow key={tx.id}>
                  <TableCell className="font-medium text-muted-foreground whitespace-nowrap">
                    {tx.date}
                  </TableCell>
                  <TableCell>{tx.description}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {tx.recipient}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={tx.status} />
                  </TableCell>
                  <TableCell className="text-right font-semibold text-gray-800">
                    {formatAmount(tx.amount)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
