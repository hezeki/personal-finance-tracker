import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function PeriodsPage() {
  const periods = await prisma.period.findMany({
    include: {
      _count: { select: { expenses: true } },
    },
    orderBy: { startDate: "desc" },
  });

  return (
    <div>
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-[#e5e5e5]">Periods</h1>
          <p className="text-sm text-[#8a8a8a] mt-0.5">
            Track your spending across time periods.
          </p>
        </div>
        <Link
          href="/periods/new"
          className="bg-[#57D978] text-gray-900 px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#4ac96a] transition-colors flex-shrink-0"
        >
          New Period
        </Link>
      </div>

      {periods.length === 0 ? (
        <div className="text-center py-20 bg-[#252525] rounded-xl border border-white/[0.07]">
          <p className="text-[#8a8a8a] mb-3">No periods yet.</p>
          <Link
            href="/periods/new"
            className="text-sm text-[#57D978] hover:underline font-medium"
          >
            Create your first period →
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {periods.map((period) => (
            <Link
              key={period.id}
              href={`/periods/${period.id}`}
              className="bg-[#252525] border border-white/[0.07] rounded-xl p-5 hover:border-[#57D978]/50 hover:shadow-lg hover:shadow-black/20 transition-all block group"
            >
              <div className="flex items-start justify-between mb-3">
                <h2 className="font-semibold text-[#e5e5e5] group-hover:text-[#57D978] transition-colors">
                  {period.name}
                </h2>
                <span className="text-xs bg-white/[0.07] text-[#8a8a8a] px-2 py-0.5 rounded-full capitalize flex-shrink-0 ml-2">
                  {period.granularity.toLowerCase()}
                </span>
              </div>
              <p className="text-sm text-[#8a8a8a] mb-4">
                {formatDate(period.startDate)} – {formatDate(period.endDate)}
              </p>
              <div className="border-t border-white/[0.06] pt-3 flex justify-between items-center">
                <span className="text-xs text-[#5a5a5a]">Net Funds Start</span>
                <span className="text-sm font-medium text-[#e5e5e5]">
                  {formatCurrency(period.netFundsStart)}
                </span>
              </div>
              <p className="text-xs text-[#5a5a5a] mt-2">
                {period._count.expenses}{" "}
                {period._count.expenses === 1 ? "expense" : "expenses"}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
