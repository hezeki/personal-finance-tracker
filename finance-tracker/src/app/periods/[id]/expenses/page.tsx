import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate, toDateInputValue } from "@/lib/format";
import { groupExpenses } from "@/lib/groupExpenses";
import type { PlainExpense } from "@/lib/groupExpenses";
import { calcBudgetForBucket } from "@/lib/calcBudget";
import type { ActiveBudgetCat } from "@/lib/calcBudget";
import { ExpenseForm } from "@/components/ExpenseForm";
import { DeleteButton } from "@/components/DeleteButton";
import { deleteExpense } from "@/lib/actions/expenses";
import { calcFundBalances } from "@/lib/calcFunds";
import type { PlainFundCategory } from "@/lib/calcFunds";
import { DateRangeFilter } from "@/components/DateRangeFilter";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ from?: string; to?: string }>;
};

export const dynamic = "force-dynamic";

export default async function ExpensesPage({ params, searchParams }: Props) {
  const [{ id: rawId }, { from, to }] = await Promise.all([
    params,
    searchParams,
  ]);
  const id = parseInt(rawId, 10);
  if (isNaN(id)) notFound();

  const [period, rawExpenses, categories, budgetCategoryPeriods, rawFunds] =
    await Promise.all([
      prisma.period.findUnique({ where: { id } }),
      prisma.expense.findMany({
        where: { periodId: id },
        include: { expenseCategory: true },
        orderBy: { date: "asc" },
      }),
      prisma.expenseCategory.findMany({ orderBy: { name: "asc" } }),
      prisma.budgetCategoryPeriod.findMany({
        where: { periodId: id },
        include: {
          budgetCategory: {
            include: { expenseCategories: { select: { id: true } } },
          },
        },
      }),
      prisma.fundCategory.findMany({
        where: { periodId: id },
        orderBy: [{ isNetFunds: "desc" }, { name: "asc" }],
      }),
    ]);

  if (!period) notFound();

  const allExpenses: PlainExpense[] = rawExpenses.map((e) => ({
    id: e.id,
    specification: e.specification,
    date: e.date,
    amount: parseFloat(e.amount.toString()),
    notes: e.notes,
    expenseCategoryId: e.expenseCategoryId,
    recurringChargeId: e.recurringChargeId,
    expenseCategory: { id: e.expenseCategory.id, name: e.expenseCategory.name },
  }));

  const fromDate = from ? new Date(from) : null;
  const toDate = to ? new Date(to) : null;
  const isFiltered = fromDate !== null || toDate !== null;

  const expenses = isFiltered
    ? allExpenses.filter((e) => {
        if (fromDate && e.date < fromDate) return false;
        if (toDate && e.date > toDate) return false;
        return true;
      })
    : allExpenses;

  const activeBudgetCats: ActiveBudgetCat[] = budgetCategoryPeriods.map(
    (bcp) => ({
      id: bcp.budgetCategory.id,
      name: bcp.budgetCategory.name,
      allocation: parseFloat(bcp.budgetCategory.allocation.toString()),
      timeframe: bcp.budgetCategory.timeframe,
      linkedCategoryIds: new Set(
        bcp.budgetCategory.expenseCategories.map((c) => c.id)
      ),
    })
  );

  const funds: PlainFundCategory[] = rawFunds.map((f) => ({
    id: f.id,
    name: f.name,
    startingBalance: parseFloat(f.startingBalance.toString()),
    weeklyReplenishment: f.weeklyReplenishment
      ? parseFloat(f.weeklyReplenishment.toString())
      : null,
    isNetFunds: f.isNetFunds,
  }));

  const periodTotal = allExpenses.reduce((s, e) => s + e.amount, 0);
  const filteredTotal = expenses.reduce((s, e) => s + e.amount, 0);

  const buckets = groupExpenses(
    expenses,
    period.startDate,
    period.endDate,
    period.granularity
  );

  const cumulativeTotals = buckets.reduce<number[]>((acc, bucket) => {
    const prev = acc.length > 0 ? acc[acc.length - 1] : 0;
    acc.push(prev + bucket.total);
    return acc;
  }, []);

  const today = toDateInputValue(new Date());
  const basePath = `/periods/${id}/expenses`;

  return (
    <div className="max-w-3xl">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-[#5a5a5a] mb-2">
        <Link href="/periods" className="hover:text-[#e5e5e5] transition-colors">
          Periods
        </Link>
        <span>/</span>
        <Link
          href={`/periods/${id}`}
          className="hover:text-[#e5e5e5] transition-colors"
        >
          {period.name}
        </Link>
        <span>/</span>
        <span className="text-[#8a8a8a]">Expenses</span>
      </div>

      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-[#e5e5e5]">Expenses</h1>
          <p className="text-sm text-[#8a8a8a] mt-1">
            {formatDate(period.startDate)} – {formatDate(period.endDate)} ·{" "}
            <span className="capitalize">{period.granularity.toLowerCase()}</span>
          </p>
        </div>
        <div className="text-right">
          {isFiltered ? (
            <>
              <p className="text-xs text-[#5a5a5a] uppercase tracking-wide">
                Filtered
              </p>
              <p className="text-xl font-semibold mt-0.5 text-[#e5e5e5]">
                {formatCurrency(filteredTotal)}
              </p>
              <p className="text-xs text-[#8a8a8a] mt-0.5">
                Period: {formatCurrency(periodTotal)}
              </p>
            </>
          ) : (
            <>
              <p className="text-xs text-[#5a5a5a] uppercase tracking-wide">
                Period Total
              </p>
              <p
                className={`text-xl font-semibold mt-0.5 ${
                  periodTotal < 0 ? "text-green-400" : "text-[#e5e5e5]"
                }`}
              >
                {formatCurrency(periodTotal)}
              </p>
            </>
          )}
        </div>
      </div>

      {/* Date range filter */}
      <div className="bg-[#252525] border border-white/[0.07] rounded-xl p-4 mb-6">
        <p className="text-xs font-medium text-[#5a5a5a] uppercase tracking-wide mb-3">
          Filter by Date
        </p>
        <Suspense>
          <DateRangeFilter basePath={basePath} />
        </Suspense>
      </div>

      {/* Inline add form */}
      <div className="bg-[#252525] border border-white/[0.07] rounded-xl p-5 mb-8">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-[#e5e5e5]">New Expense</h2>
          <Link
            href="/categories"
            className="text-xs text-[#8a8a8a] hover:text-[#e5e5e5] transition-colors"
          >
            Manage categories
          </Link>
        </div>
        <ExpenseForm periodId={id} categories={categories} today={today} />
      </div>

      {/* Grouped expense list */}
      {buckets.length === 0 ? (
        <p className="text-sm text-[#8a8a8a] italic text-center py-10">
          {isFiltered
            ? "No expenses in this date range."
            : "No expenses yet. Add one above."}
        </p>
      ) : (
        <div className="space-y-8">
          {buckets.map((bucket, bucketIndex) => {
            const budgetResults =
              activeBudgetCats.length > 0
                ? calcBudgetForBucket(bucket.expenses, activeBudgetCats)
                : [];
            const fundBalances =
              funds.length > 0
                ? calcFundBalances(funds, bucketIndex, cumulativeTotals[bucketIndex])
                : [];

            return (
              <div key={bucket.key}>
                {/* Bucket header */}
                <div className="flex items-baseline justify-between border-b border-white/[0.06] pb-2 mb-3">
                  <div>
                    <span className="text-sm font-semibold text-[#e5e5e5]">
                      {bucket.label}
                    </span>
                    {bucket.dateRange && (
                      <span className="ml-2 text-xs text-[#8a8a8a]">
                        {bucket.dateRange}
                      </span>
                    )}
                  </div>
                  <span
                    className={`text-sm font-medium ${
                      bucket.total < 0 ? "text-green-400" : "text-[#8a8a8a]"
                    }`}
                  >
                    {formatCurrency(bucket.total)}
                  </span>
                </div>

                {/* Expense rows */}
                {bucket.expenses.length === 0 ? (
                  <p className="text-xs text-[#5a5a5a] italic pl-1">
                    No expenses this{" "}
                    {period.granularity.toLowerCase().slice(0, -1)}.
                  </p>
                ) : (
                  <div className="space-y-1">
                    {bucket.expenses.map((expense) => (
                      <div
                        key={expense.id}
                        className="flex items-start justify-between rounded-lg px-3 py-2.5 hover:bg-white/[0.04] group"
                      >
                        <div className="flex-1 min-w-0 mr-4">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm text-[#e5e5e5] font-medium truncate">
                              {expense.specification}
                            </span>
                            <span className="text-xs bg-white/[0.06] text-[#8a8a8a] px-1.5 py-0.5 rounded shrink-0">
                              {expense.expenseCategory.name}
                            </span>
                            {expense.recurringChargeId && (
                              <span className="text-xs bg-[#57D978]/10 text-[#57D978] px-1.5 py-0.5 rounded shrink-0">
                                recurring
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-3 mt-0.5">
                            <span className="text-xs text-[#5a5a5a]">
                              {formatDate(expense.date)}
                            </span>
                            {expense.notes && (
                              <span className="text-xs text-[#5a5a5a] italic truncate">
                                {expense.notes}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <span
                            className={`text-sm font-medium tabular-nums ${
                              expense.amount < 0
                                ? "text-green-400"
                                : "text-[#e5e5e5]"
                            }`}
                          >
                            {formatCurrency(expense.amount)}
                          </span>
                          <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Link
                              href={`/periods/${id}/expenses/${expense.id}/edit`}
                              className="text-xs text-[#8a8a8a] hover:text-[#57D978] transition-colors"
                            >
                              Edit
                            </Link>
                            <DeleteButton
                              action={deleteExpense}
                              hiddenFields={{ id: expense.id, periodId: id }}
                              label="Del"
                              confirmMessage={`Delete "${expense.specification}"?`}
                              className="text-xs text-[#8a8a8a] hover:text-red-400 transition-colors"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Budget tracking summary */}
                {budgetResults.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-white/[0.06]">
                    <div className="space-y-1.5">
                      {budgetResults.map((result) => (
                        <div
                          key={result.id}
                          className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-white/[0.04]"
                        >
                          <span className="text-xs text-[#8a8a8a]">
                            {result.name}
                          </span>
                          <div className="flex items-center gap-3">
                            <span className="text-xs text-[#8a8a8a] tabular-nums">
                              {formatCurrency(result.spent)}{" "}
                              <span className="text-[#5a5a5a]">
                                / {formatCurrency(result.allocation)}
                              </span>
                            </span>
                            <span
                              className={`text-xs font-medium tabular-nums w-24 text-right ${
                                result.surplus < 0
                                  ? "text-red-400"
                                  : "text-green-400"
                              }`}
                            >
                              {result.surplus >= 0 ? "+" : ""}
                              {formatCurrency(result.surplus)}{" "}
                              {result.surplus >= 0 ? "surplus" : "over"}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Fund balance summary */}
                {fundBalances.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-white/[0.06]">
                    <p className="text-xs font-medium text-[#5a5a5a] uppercase tracking-wide px-3 mb-1.5">
                      Fund Balances
                    </p>
                    <div className="space-y-1.5">
                      {fundBalances.map((fund) => (
                        <div
                          key={fund.id}
                          className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-[#57D978]/[0.06]"
                        >
                          <span className="text-xs text-[#8a8a8a]">
                            {fund.isNetFunds ? "Net Funds" : fund.name}
                          </span>
                          <span
                            className={`text-xs font-medium tabular-nums ${
                              fund.remaining < 0
                                ? "text-red-400"
                                : "text-[#57D978]"
                            }`}
                          >
                            {formatCurrency(fund.remaining)} remaining
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
