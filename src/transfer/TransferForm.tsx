import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { useNavigate } from "react-router-dom";
import { useAccountStore } from "@/store/accountStore";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { useMinLoading } from "@/hooks/useMinLoading";
import { ArrowLeft, Send, AlertCircle, CheckCircle2 } from "lucide-react";
import { useState } from "react";

const transferSchema = z.object({
  recipient: z
    .string()
    .min(3, "Recipient must be at least 3 characters.")
    .max(80),
  amount: z
    .string()
    .min(1, "Amount is required.")
    .refine((v) => !isNaN(parseFloat(v.replace(",", "."))), {
      message: "Enter a valid amount.",
    })
    .refine((v) => parseFloat(v.replace(",", ".")) > 0, {
      message: "Amount must be greater than zero.",
    }),
  description: z.string().min(1, "Description is required.").max(120),
});

type TransferFormValues = z.infer<typeof transferSchema>;

export function TransferForm() {
  const { balance, submitTransfer } = useAccountStore();
  const navigate = useNavigate();
  const [success, setSuccess] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const { isLoading, run } = useMinLoading(3000);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TransferFormValues>({
    resolver: zodResolver(transferSchema),
    defaultValues: { recipient: "", amount: "", description: "" },
  });

  async function onSubmit(values: TransferFormValues) {
    setApiError(null);
    const numericAmount = parseFloat(values.amount.replace(",", "."));
    try {
      await run(() =>
        submitTransfer({
          recipient: values.recipient,
          amount: numericAmount,
          description: values.description,
        })
      );
      setSuccess(true);
      reset();
      setTimeout(() => {
        setSuccess(false);
        navigate("/dashboard");
      }, 2000);
    } catch (e: unknown) {
      setApiError(e instanceof Error ? e.message : "Transfer failed. Please try again.");
    }
  }

  return (
    <div className="min-h-screen bg-muted/10">
      <div className="container mx-auto max-w-lg p-4 md:p-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-full hover:bg-gray-100 transition-colors"
            aria-label="Go back"
          >
            <ArrowLeft size={20} className="text-gray-600" />
          </button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">
              New Transfer
            </h1>
            <p className="text-sm text-gray-500 mt-0.5">
              Available balance:{" "}
              <span className="font-semibold text-gray-800">
                R${" "}
                {balance.toLocaleString("pt-BR", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </span>
            </p>
          </div>
        </div>

        {/* Success message */}
        {success && (
          <div className="flex items-center gap-3 bg-green-50 border border-green-200 text-green-800 rounded-lg p-4 mb-6">
            <CheckCircle2 size={20} className="shrink-0" />
            <p className="text-sm font-medium">Transfer sent successfully! Redirecting…</p>
          </div>
        )}

        {/* API Error */}
        {apiError && (
          <div className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 rounded-lg p-4 mb-6">
            <AlertCircle size={20} className="shrink-0" />
            <p className="text-sm font-medium">{apiError}</p>
          </div>
        )}

        {/* Form Card */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-6"
        >
          {/* Recipient */}
          <div className="space-y-2">
            <Label htmlFor="recipient" className="text-sm font-medium text-gray-700">
              Recipient name or account
            </Label>
            <Input
              id="recipient"
              placeholder="e.g. JobZ Silva or 123456-7"
              {...register("recipient")}
              className={errors.recipient ? "border-red-400 focus-visible:ring-red-400" : ""}
            />
            {errors.recipient && (
              <p className="text-xs text-red-500 flex items-center gap-1">
                <AlertCircle size={12} /> {errors.recipient.message}
              </p>
            )}
          </div>

          {/* Amount */}
          <div className="space-y-2">
            <Label htmlFor="amount" className="text-sm font-medium text-gray-700">
              Amount (R$)
            </Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium select-none">
                
              </span>
              <Input
                id="amount"
                placeholder="0,00"
                {...register("amount")}
                className={`pl-9 ${errors.amount ? "border-red-400 focus-visible:ring-red-400" : ""}`}
              />
            </div>
            {errors.amount && (
              <p className="text-xs text-red-500 flex items-center gap-1">
                <AlertCircle size={12} /> {errors.amount.message}
              </p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description" className="text-sm font-medium text-gray-700">
              Description
            </Label>
            <Input
              id="description"
              placeholder="e.g. Rent payment, Loan installment…"
              {...register("description")}
              className={errors.description ? "border-red-400 focus-visible:ring-red-400" : ""}
            />
            {errors.description && (
              <p className="text-xs text-red-500 flex items-center gap-1">
                <AlertCircle size={12} /> {errors.description.message}
              </p>
            )}
          </div>

          <Button
            type="submit"
            disabled={isLoading || success}
            className="w-full h-12 text-base font-semibold gap-2"
          >
            {isLoading ? (
              <>
                <Spinner size="h-[28px] w-[28px]" label="Processing…" />
                Processing…
              </>
            ) : (
              <>
                <Send size={18} />
                Send Transfer
              </>
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
