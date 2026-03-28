import { BalanceCard } from "../components/BalanceCard";
import { HeroCard } from "../components/HeroCard";
import { RecentTransactions } from "../components/RecentTransactions";

export function DashboardPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <HeroCard />
        <BalanceCard />
        {/* We can add more generic metric cards here later */}
      </div>
      <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-4">
        <RecentTransactions />
      </div>
    </div>
  );
}
