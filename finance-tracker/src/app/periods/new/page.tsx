import Link from "next/link";
import { PeriodForm } from "@/components/PeriodForm";

export default function NewPeriodPage() {
  return (
    <div className="max-w-lg">
      <div className="mb-6">
        <Link
          href="/periods"
          className="text-sm text-[#5a5a5a] hover:text-[#e5e5e5] transition-colors"
        >
          ← Periods
        </Link>
        <h1 className="text-2xl font-semibold text-[#e5e5e5] mt-2">
          New Period
        </h1>
        <p className="text-sm text-[#8a8a8a] mt-1">
          Periods are named time spans that contain all your transactions and
          budget definitions.
        </p>
      </div>

      <div className="bg-[#252525] rounded-xl border border-white/[0.07] p-6">
        <PeriodForm />
      </div>
    </div>
  );
}
