import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/format";
import { deleteBudgetCategory } from "@/lib/actions/budgetCategories";
import { AddBudgetCategoryForm } from "@/components/AddBudgetCategoryForm";
import { DeleteButton } from "@/components/DeleteButton";

export const dynamic = "force-dynamic";

export default async function BudgetCategoriesPage() {
  const budgetCategories = await prisma.budgetCategory.findMany({
    include: {
      expenseCategories: { select: { id: true, name: true } },
      _count: { select: { budgetCategoryPeriods: true } },
    },
    orderBy: { name: "asc" },
  });

  return (
    <div className="max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-[#e5e5e5]">
          Budget Categories
        </h1>
        <p className="text-sm text-[#8a8a8a] mt-0.5">
          Spend-focus tracking: each category defines an allocation and
          shows whether you&#39;ve gone over or under per time period.
        </p>
      </div>

      <div className="bg-[#252525] border border-white/[0.07] rounded-xl divide-y divide-white/[0.06] mb-6">
        {budgetCategories.length === 0 ? (
          <p className="text-sm text-[#8a8a8a] italic px-5 py-6 text-center">
            No budget categories yet. Add one below.
          </p>
        ) : (
          budgetCategories.map((bc) => (
            <div key={bc.id} className="px-5 py-4">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-sm font-medium text-[#e5e5e5]">
                    {bc.name}
                  </span>
                  <span className="ml-2 text-xs text-[#8a8a8a]">
                    {formatCurrency(bc.allocation)}/
                    {bc.timeframe.toLowerCase().replace("ly", "")}
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-xs text-[#5a5a5a]">
                    {bc._count.budgetCategoryPeriods}{" "}
                    {bc._count.budgetCategoryPeriods === 1 ? "period" : "periods"}
                  </span>
                  <Link
                    href={`/budget-categories/${bc.id}/edit`}
                    className="text-xs text-[#8a8a8a] hover:text-[#e5e5e5] transition-colors"
                  >
                    Edit
                  </Link>
                  <DeleteButton
                    action={deleteBudgetCategory}
                    hiddenFields={{ id: bc.id }}
                    label="Remove"
                    confirmMessage={`Remove budget category "${bc.name}"? It will be unlinked from all expense categories and periods.`}
                    className="text-xs text-red-400 hover:text-red-300 transition-colors"
                  />
                </div>
              </div>

              {bc.expenseCategories.length > 0 && (
                <p className="mt-1 text-xs text-[#8a8a8a]">
                  Tracks: {bc.expenseCategories.map((c) => c.name).join(", ")}
                </p>
              )}
              {bc.expenseCategories.length === 0 && (
                <p className="mt-1 text-xs text-amber-400">
                  No expense categories linked — go to{" "}
                  <a href="/categories" className="underline hover:text-amber-300">
                    Categories
                  </a>{" "}
                  to link some.
                </p>
              )}
            </div>
          ))
        )}
      </div>

      <div className="bg-[#252525] border border-white/[0.07] rounded-xl p-5">
        <p className="text-sm font-medium text-[#8a8a8a] mb-3">
          Add Budget Category
        </p>
        <AddBudgetCategoryForm />
      </div>
    </div>
  );
}
