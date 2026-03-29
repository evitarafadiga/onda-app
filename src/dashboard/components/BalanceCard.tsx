import { TrendingUp, ArrowRight, Send } from "lucide-react";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAccountStore } from "@/store/accountStore";
import { Spinner } from "@/components/ui/spinner";
import { useMinLoading } from "@/hooks/useMinLoading";

export function BalanceCard() {
  const { balance, fetchBalance } = useAccountStore();
  const navigate = useNavigate();
  const { isLoading, run } = useMinLoading(3000);

  useEffect(() => {
    run(fetchBalance);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);  // run only once on mount

  return (
    <div className="bg-white rounded-lg p-5 shadow-sm border border-gray-100 flex flex-col gap-4">
      <div>
        <div className="flex items-center justify-between text-gray-400 mb-1">
          <span className="text-sm font-normal">Currency in account</span>
          <button className="text-[10px] font-medium uppercase tracking-wider text-gray-400 flex items-center p-1 px-2 border rounded-full border-gray-100">
            hide <span className="ml-1 text-[8px]">▲</span>
          </button>
        </div>

        {isLoading ? (
          <div className="flex items-center gap-3 h-10">
            <Spinner size="h-[28px] w-[28px]" label="Loading balance…" />
            <span className="text-sm text-gray-400">Updating balance…</span>
          </div>
        ) : (
          <div className="text-[32px] font-light text-gray-800 tracking-tight">
            R${" "}
            {balance.toLocaleString("pt-BR", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </div>
        )}
      </div>

      {/* Promo Box */}
      <div className="bg-[#F8F9FA] rounded-md p-4 flex items-center gap-4 cursor-pointer hover:bg-gray-50 transition-colors">
        <div className="text-brand-blue">
          <TrendingUp size={24} />
        </div>
        <div className="flex-1">
          <p className="text-sm font-medium text-[#E66E19] leading-tight">
            Make your money work for you. Invest now.
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between pt-1">
        <button onClick={() => navigate("/statement")} className="text-sm font-bold text-brand-blue hover:underline flex items-center gap-1">
          view statement <ArrowRight size={14} />
        </button>
        <button
          onClick={() => navigate("/transfer")}
          className="flex items-center gap-2 bg-brand-blue text-white text-sm font-semibold px-4 py-2 rounded-full hover:bg-brand-light transition-colors"
        >
          <Send size={14} />
          Transfer
        </button>
      </div>
    </div>
  );
}
