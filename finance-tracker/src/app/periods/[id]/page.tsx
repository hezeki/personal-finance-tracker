import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate } from "@/lib/format";
import { FundCategoryForm } from "@/components/FundCategoryForm";
import { DeleteButton } from "@/components/DeleteButton";
import { GenerateRecurringForm } from "@/components/GenerateRecurringForm";
import {
  deletePeriod,
  deleteFundCategory,
} from "@/lib/actions/periods";
import {
  assignBudgetCategoryToPeriod,
  removeBudgetCategoryFromPeriod,
} from "@/lib/actions/budgetCategories";

type Props = { params: Promise<{ id: string }> };

export default async function PeriodDetailPage({ params }: Props) {
  const { id: rawId } = await params;
  const id = parseInt(rawId, 10);
  if (isNaN(id)) notFound();

  const [period, allBudgetCategories, expenseCategories] = await Promise.all([
    prisma.period.findUnique({
      where: { id },
      include: {
        fundCategories: {
          orderBy: [{ isNetFunds: "desc" }, { name: "asc" }],
        },
        budgetCategoryPeriods: {
          include: { budgetCategory: true },
          orderBy: { budgetCategory: { name: "asc" } },
        },
        _count: { select: { expenses: true } },
      },
    }),
    prisma.budgetCategory.findMany({ orderBy: { name: "asc" } }),
    prisma.expenseCategory.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  if (!period) notFound();

  const expenseTotalResult = await prisma.expense.aggregate({
    where: { periodId: id },
    _sum: { amount: true },
  });
  const totalSpent = parseFloat(
    (expenseTotalResult._sum.amount ?? 0).toString()
  );

  const now = new Date();
  const effectiveNow = now < period.endDate ? now : period.endDate;
  const weeksElapsed = Math.floor(
    (effectiveNow.getTime() - period.startDate.getTime()) / (7 * 24 * 60 * 60 * 1000)
  );

  const netFunds = period.fundCategories.find((f) => f.isNetFunds);
  const otherFunds = period.fundCategories.filter((f) => !f.isNetFunds);

  const assignedBudgetIds = new Set(
    period.budgetCategoryPeriods.map((bcp) => bcp.budgetCategoryId)
  );
  const unassignedBudgetCategories = allBudgetCategories.filter(
    (bc) => !assignedBudgetIds.has(bc.id)
  );

  const assignAction = assignBudgetCategoryToPeriod.bind(null, id);

  return (
    <div className="max-w-2xl">
      {/* Breadcrumb */}
      <Link
        href="/periods"
        className="text-sm text-[#5a5a5a] hover:text-[#e5e5e5] transition-colors"
      >
        ← Periods
      </Link>

      {/* Header */}
      <div className="flex items-start justify-between mt-2 mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-[#e5e5e5]">
            {period.name}
          </h1>
          <p className="text-sm text-[#8a8a8a] mt-1">
            {formatDate(period.startDate)} – {formatDate(period.endDate)} ·{" "}
            <span className="capitalize">{period.granularity.toLowerCase()}</span>
          </p>
        </div>
        <div className="flex items-center gap-3 mt-1">
          <Link
            href={`/periods/${id}/edit`}
            className="text-sm text-[#8a8a8a] hover:text-[#e5e5e5] transition-colors"
          >
            Edit
          </Link>
          <DeleteButton
            action={deletePeriod}
            hiddenFields={{ id }}
            label="Delete"
            confirmMessage={`Delete "${period.name}" and all its data? This cannot be undone.`}
            className="text-sm text-red-400 hover:text-red-300 transition-colors"
          />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-[#252525] border border-white/[0.07] rounded-xl p-4">
          <p className="text-xs text-[#5a5a5a] uppercase tracking-wide">
            Expenses
          </p>
          <p className="text-2xl font-semibold text-[#e5e5e5] mt-1">
            {period._count.expenses}
          </p>
        </div>
        <div className="bg-[#252525] border border-white/[0.07] rounded-xl p-4">
          <p className="text-xs text-[#5a5a5a] uppercase tracking-wide">
            Budget Categories
          </p>
          <p className="text-2xl font-semibold text-[#e5e5e5] mt-1">
            {period.budgetCategoryPeriods.length}
          </p>
        </div>
      </div>

      {/* Budget Categories */}
      <div className="bg-[#252525] border border-white/[0.07] rounded-xl p-6 mb-6">
        <h2 className="font-semibold text-[#e5e5e5] mb-4">Budget Categories</h2>

        <div className="divide-y divide-white/[0.06]">
          {period.budgetCategoryPeriods.length === 0 ? (
            <p className="text-sm text-[#8a8a8a] italic py-2">
              None assigned yet.
            </p>
          ) : (
            period.budgetCategoryPeriods.map((bcp) => (
              <div
                key={bcp.id}
                className="flex items-center justify-between py-3"
              >
                <div>
                  <span className="text-sm font-medium text-[#e5e5e5]">
                    {bcp.budgetCategory.name}
                  </span>
                  <span className="ml-2 text-xs text-[#8a8a8a]">
                    {formatCurrency(bcp.budgetCategory.allocation)}/
                    {bcp.budgetCategory.timeframe.toLowerCase().replace("ly", "")}
                  </span>
                </div>
                <DeleteButton
                  action={removeBudgetCategoryFromPeriod}
                  hiddenFields={{ id: bcp.id, periodId: id }}
                  label="Remove"
                  confirmMessage={`Remove "${bcp.budgetCategory.name}" from this period?`}
                  className="text-xs text-red-400 hover:text-red-300 transition-colors"
                />
              </div>
            ))
          )}
        </div>

        {/* Assign form */}
        <div className="mt-4 pt-4 border-t border-white/[0.06]">
          {allBudgetCategories.length === 0 ? (
            <p className="text-sm text-[#8a8a8a]">
              No budget categories exist yet.{" "}
              <a href="/budget-categories" className="text-[#57D978] hover:underline">
                Create some first.
              </a>
            </p>
          ) : unassignedBudgetCategories.length === 0 ? (
            <p className="text-sm text-[#8a8a8a] italic">
              All budget categories are assigned to this period.
            </p>
          ) : (
            <form action={assignAction} className="flex gap-2">
              <select
                name="budgetCategoryId"
                className="flex-1 rounded-lg border border-white/[0.1] bg-[#2a2a2a] px-3 py-2 text-sm text-[#e5e5e5] focus:border-[#57D978]/50 focus:outline-none"
              >
                {unassignedBudgetCategories.map((bc) => (
                  <option key={bc.id} value={bc.id}>
                    {bc.name} ({formatCurrency(bc.allocation)}/
                    {bc.timeframe.toLowerCase().replace("ly", "")})
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="bg-[#57D978] text-gray-900 px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#4ac96a] transition-colors"
              >
                Assign
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Fund Categories */}
      <div className="bg-[#252525] border border-white/[0.07] rounded-xl p-6 mb-6">
        <h2 className="font-semibold text-[#e5e5e5] mb-4">Fund Categories</h2>

        <div className="divide-y divide-white/[0.06]">
          {netFunds && (() => {
            const remaining = parseFloat(netFunds.startingBalance.toString()) - totalSpent;
            return (
              <div className="flex items-center justify-between py-3">
                <div>
                  <span className="text-sm font-medium text-[#e5e5e5]">
                    Net Funds
                  </span>
                  <span className="ml-2 text-xs bg-[#57D978]/10 text-[#57D978] px-2 py-0.5 rounded-full">
                    mandatory
                  </span>
                  <span className="ml-2 text-xs text-[#8a8a8a]">
                    started {formatCurrency(netFunds.startingBalance)}
                  </span>
                </div>
                <span className={`text-sm font-semibold tabular-nums ${remaining < 0 ? "text-red-400" : "text-[#e5e5e5]"}`}>
                  {formatCurrency(remaining)} left
                </span>
              </div>
            );
          })()}

          {otherFunds.map((fund) => {
            const replenishment = fund.weeklyReplenishment
              ? parseFloat(fund.weeklyReplenishment.toString()) * weeksElapsed
              : 0;
            const remaining =
              parseFloat(fund.startingBalance.toString()) +
              replenishment -
              totalSpent;
            return (
              <div
                key={fund.id}
                className="flex items-center justify-between py-3"
              >
                <div>
                  <span className="text-sm font-medium text-[#e5e5e5]">
                    {fund.name}
                  </span>
                  {fund.weeklyReplenishment && (
                    <span className="ml-2 text-xs text-[#8a8a8a]">
                      +{formatCurrency(fund.weeklyReplenishment)}/wk · started {formatCurrency(fund.startingBalance)}
                    </span>
                  )}
                  {!fund.weeklyReplenishment && (
                    <span className="ml-2 text-xs text-[#8a8a8a]">
                      started {formatCurrency(fund.startingBalance)}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-4">
                  <span className={`text-sm font-semibold tabular-nums ${remaining < 0 ? "text-red-400" : "text-[#e5e5e5]"}`}>
                    {formatCurrency(remaining)} left
                  </span>
                  <DeleteButton
                    action={deleteFundCategory}
                    hiddenFields={{ id: fund.id, periodId: id }}
                    label="Remove"
                    confirmMessage={`Remove "${fund.name}" fund from this period?`}
                    className="text-xs text-red-400 hover:text-red-300 transition-colors"
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-4 pt-4 border-t border-white/[0.06]">
          <p className="text-sm font-medium text-[#8a8a8a] mb-2">
            Add Fund Category
          </p>
          <FundCategoryForm periodId={id} />
        </div>
      </div>

      {/* Quick links */}
      <div className="bg-[#252525] border border-white/[0.07] rounded-xl p-6 mb-6">
        <h2 className="font-semibold text-[#e5e5e5] mb-4">Period Data</h2>
        <Link
          href={`/periods/${id}/expenses`}
          className="flex items-center justify-between p-3 rounded-lg border border-white/[0.07] hover:border-[#57D978]/50 hover:bg-white/[0.03] transition-all group"
        >
          <div>
            <p className="text-sm font-medium text-[#e5e5e5]">Expenses</p>
            <p className="text-xs text-[#8a8a8a] mt-0.5">
              Log and view transactions grouped by{" "}
              {period.granularity.toLowerCase().slice(0, -1)}
            </p>
          </div>
          <span className="text-[#5a5a5a] group-hover:text-[#57D978] transition-colors">
            →
          </span>
        </Link>
      </div>

      {/* Generate recurring charges */}
      <div className="bg-[#252525] border border-white/[0.07] rounded-xl p-6">
        <h2 className="font-semibold text-[#e5e5e5] mb-1">
          Generate Recurring Charges
        </h2>
        <p className="text-xs text-[#8a8a8a] mb-4">
          Creates expenses for all active recurring charges that fall within
          this period. Already-generated charges are skipped.
        </p>
        <GenerateRecurringForm periodId={id} categories={expenseCategories} />
      </div>
    </div>
  );
}
