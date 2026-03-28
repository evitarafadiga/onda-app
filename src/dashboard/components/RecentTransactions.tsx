import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
const mockTransactions = [
  { id: "1", date: "2026-03-25", description: "Onda Pay Invoice", amount: "+$250.00", status: "Completed" },
  { id: "2", date: "2026-03-24", description: "JobZ Web Services", amount: "-$45.00", status: "Completed" },
  { id: "3", date: "2026-03-22", description: "Stripe Payout", amount: "+$1,200.00", status: "Pending" },
  { id: "4", date: "2026-03-20", description: "Uber Ride", amount: "-$12.50", status: "Completed" },
];

export function RecentTransactions() {
  return (
    <Card className="col-span-1 lg:col-span-3">
      <CardHeader>
        <CardTitle>Recent Transactions</CardTitle>
        <CardDescription>You have made 264 transactions this month.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockTransactions.map((tx) => (
              <TableRow key={tx.id}>
                <TableCell className="font-medium text-muted-foreground">{tx.date}</TableCell>
                <TableCell>{tx.description}</TableCell>
                <TableCell>
                  <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ${tx.status === "Pending" ? "bg-secondary text-secondary-foreground" : "bg-primary text-primary-foreground"}`}>
                    {tx.status}
                  </span>
                </TableCell>
                <TableCell className="text-right font-medium">{tx.amount}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
