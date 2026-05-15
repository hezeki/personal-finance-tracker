import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/format";
import {
  deleteExpenseCategory,
  seedDefaultCategories,
} from "@/lib/actions/categories";
import { AddCategoryForm } from "@/components/AddCategoryForm";
import { DeleteButton } from "@/components/DeleteButton";
import { BudgetLinkForm } from "@/components/BudgetLinkForm";

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  const [categories, budgetCategories] = await Promise.all([
    prisma.expenseCategory.findMany({
      include: { _count: { select: { expenses: true } } },
      orderBy: { name: "asc" },
    }),
    prisma.budgetCategory.findMany({ orderBy: { name: "asc" } }),
  ]);

  // Serialize Decimal allocations for the client component
  const budgetOptions = budgetCategories.map((bc) => ({
    id: bc.id,
    label: `${bc.name} (${formatCurrency(parseFloat(bc.allocation.toString()))}/${bc.timeframe.toLowerCase().replace("ly", "")})`,
  }));

  return (
    <div className="max-w-2xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-[#e5e5e5]">
            Expense Categories
          </h1>
          <p className="text-sm text-[#8a8a8a] mt-0.5">
            Labels applied to each expense. Link a category to a budget to
            enable spend tracking.
          </p>
        </div>
        {categories.length === 0 && (
          <form action={seedDefaultCategories}>
            <button
              type="submit"
              className="text-sm bg-white/[0.06] text-[#e5e5e5] border border-white/[0.1] px-4 py-2 rounded-lg hover:bg-white/[0.1] transition-colors"
            >
              Load defaults
            </button>
          </form>
        )}
      </div>

      <div className="bg-[#252525] border border-white/[0.07] rounded-xl divide-y divide-white/[0.06] mb-6">
        {categories.length > 0 && (
          <div className="grid grid-cols-3 px-5 py-2 text-xs font-medium text-[#5a5a5a] uppercase tracking-wide">
            <span>Name</span>
            <span className="text-center">Links to budget</span>
            <span className="text-right">Actions</span>
          </div>
        )}

        {categories.length === 0 ? (
          <p className="text-sm text-[#8a8a8a] italic px-5 py-6 text-center">
            No categories yet. Add one below or load the defaults.
          </p>
        ) : (
          categories.map((cat) => (
            <div
              key={cat.id}
              className="grid grid-cols-3 items-center px-5 py-3 gap-3"
            >
              <div>
                <span className="text-sm font-medium text-[#e5e5e5]">
                  {cat.name}
                </span>
                <span className="ml-2 text-xs text-[#5a5a5a]">
                  {cat._count.expenses}{" "}
                  {cat._count.expenses === 1 ? "expense" : "expenses"}
                </span>
              </div>

              <BudgetLinkForm
                categoryId={cat.id}
                currentBudgetCategoryId={cat.budgetCategoryId}
                options={budgetOptions}
              />

              <div className="flex justify-end">
                {cat._count.expenses === 0 ? (
                  <DeleteButton
                    action={deleteExpenseCategory}
                    hiddenFields={{ id: cat.id }}
                    label="Remove"
                    confirmMessage={`Remove category "${cat.name}"?`}
                    className="text-xs text-red-400 hover:text-red-300 transition-colors"
                  />
                ) : (
                  <span className="text-xs text-[#5a5a5a]">in use</span>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <div className="bg-[#252525] border border-white/[0.07] rounded-xl p-5">
        <p className="text-sm font-medium text-[#8a8a8a] mb-3">Add Category</p>
        <AddCategoryForm />
      </div>
    </div>
  );
}
