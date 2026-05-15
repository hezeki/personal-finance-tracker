import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const today = new Date();

  const [activePeriods, recentExpenses] = await Promise.all([
    prisma.period.findMany({
      where: { startDate: { lte: today }, endDate: { gte: today } },
      include: {
        expenses: { select: { amount: true } },
        _count: { select: { expenses: true } },
      },
      orderBy: { startDate: "desc" },
    }),
    prisma.expense.findMany({
      orderBy: { date: "desc" },
      take: 8,
      include: {
        expenseCategory: { select: { name: true } },
        period: { select: { id: true, name: true } },
      },
    }),
  ]);

  const greetings = [
    "What's the damage?",
    "How's the wallet looking?",
    "Let's see those digits.",
    "Numbers don't lie.",
    "Time to face the budget.",
    "Money check — let's go.",
    "Ready to crunch some numbers?",
    "How are the finances holding up?",
  ];
  const greeting = greetings[Math.floor(Math.random() * greetings.length)];

  return (
    <div className="flex flex-col items-center pt-8">
      {/* Hero — centered, Claude.ai style */}
      <div className="text-center mb-10 w-full max-w-xl">
        <h1 className="text-[1.75rem] font-semibold text-[#b0b0b0] tracking-tight leading-tight mb-2">
          {greeting}
        </h1>
        <p className="text-base text-[#8a8a8a]">
          {today.toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric",
          })}
        </p>
      </div>

      {/* Active Periods */}
      <div className="w-full max-w-2xl mb-8">
        <p className="text-xs font-medium text-[#5a5a5a] uppercase tracking-wider mb-3">
          Active Periods
        </p>
        {activePeriods.length === 0 ? (
          <div className="bg-[#252525] border border-white/[0.07] rounded-xl p-10 text-center">
            <p className="text-[#8a8a8a] text-sm mb-3">No active periods right now.</p>
            <Link
              href="/periods/new"
              className="text-sm text-[#57D978] hover:underline font-medium"
            >
              Create a period →
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {activePeriods.map((period) => {
              const totalSpent = period.expenses.reduce(
                (sum, e) => sum + parseFloat(e.amount.toString()),
                0
              );
              const netStart = parseFloat(period.netFundsStart.toString());
              const remaining = netStart - totalSpent;
              const pctUsed =
                netStart > 0 ? Math.min((totalSpent / netStart) * 100, 100) : 0;

              return (
                <Link
                  key={period.id}
                  href={`/periods/${period.id}`}
                  className="bg-[#252525] border border-white/[0.07] rounded-xl p-5 hover:border-[#57D978]/50 hover:shadow-lg hover:shadow-black/20 transition-all block group"
                >
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="font-semibold text-[#e5e5e5] group-hover:text-[#57D978] transition-colors">
                      {period.name}
                    </h3>
                    <span className="text-xs bg-[#57D978]/10 text-[#57D978] px-2 py-0.5 rounded-full flex-shrink-0 ml-2">
                      active
                    </span>
                  </div>

                  <p className="text-xs text-[#8a8a8a] mb-4">
                    {formatDate(period.startDate)} – {formatDate(period.endDate)}
                  </p>

                  {/* Spend progress bar */}
                  <div className="mb-4">
                    <div className="h-1 bg-white/[0.06] rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          pctUsed > 90
                            ? "bg-red-400"
                            : pctUsed > 70
                            ? "bg-amber-400"
                            : "bg-[#57D978]"
                        }`}
                        style={{ width: `${pctUsed}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-xs text-[#5a5a5a]">Net Funds Remaining</p>
                      <p
                        className={`text-lg font-semibold tabular-nums ${
                          remaining < 0 ? "text-red-400" : "text-[#e5e5e5]"
                        }`}
                      >
                        {formatCurrency(remaining)}
                      </p>
                    </div>
                    <p className="text-xs text-[#5a5a5a]">
                      {period._count.expenses}{" "}
                      {period._count.expenses === 1 ? "expense" : "expenses"}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Recent Transactions */}
      <div className="w-full max-w-2xl">
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs font-medium text-[#5a5a5a] uppercase tracking-wider">
            Recent Transactions
          </p>
          <Link
            href="/periods"
            className="text-xs text-[#8a8a8a] hover:text-[#57D978] transition-colors"
          >
            All periods →
          </Link>
        </div>

        <div className="bg-[#252525] border border-white/[0.07] rounded-xl divide-y divide-white/[0.06]">
          {recentExpenses.length === 0 ? (
            <p className="text-sm text-[#8a8a8a] italic px-5 py-10 text-center">
              No transactions yet.
            </p>
          ) : (
            recentExpenses.map((expense) => {
              const amount = parseFloat(expense.amount.toString());
              return (
                <div
                  key={expense.id}
                  className="flex items-center justify-between px-5 py-3 hover:bg-white/[0.02] transition-colors"
                >
                  <div className="flex-1 min-w-0 mr-4">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-[#e5e5e5] font-medium truncate">
                        {expense.specification}
                      </span>
                      <span className="text-xs bg-white/[0.06] text-[#8a8a8a] px-1.5 py-0.5 rounded shrink-0">
                        {expense.expenseCategory.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-[#5a5a5a]">
                        {formatDate(expense.date)}
                      </span>
                      <span className="text-[#3a3a3a]">·</span>
                      <Link
                        href={`/periods/${expense.period.id}`}
                        className="text-xs text-[#5a5a5a] hover:text-[#8a8a8a] transition-colors"
                      >
                        {expense.period.name}
                      </Link>
                    </div>
                  </div>
                  <span
                    className={`text-sm font-medium tabular-nums shrink-0 ${
                      amount < 0 ? "text-green-400" : "text-[#e5e5e5]"
                    }`}
                  >
                    {formatCurrency(amount)}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
