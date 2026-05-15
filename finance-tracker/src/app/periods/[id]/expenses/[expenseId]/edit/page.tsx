import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { toDateInputValue } from "@/lib/format";
import { ExpenseForm } from "@/components/ExpenseForm";

type Props = { params: Promise<{ id: string; expenseId: string }> };

export default async function EditExpensePage({ params }: Props) {
  const { id: rawId, expenseId: rawExpenseId } = await params;
  const periodId = parseInt(rawId, 10);
  const expenseId = parseInt(rawExpenseId, 10);
  if (isNaN(periodId) || isNaN(expenseId)) notFound();

  const [expense, categories] = await Promise.all([
    prisma.expense.findUnique({
      where: { id: expenseId, periodId },
      include: { expenseCategory: true },
    }),
    prisma.expenseCategory.findMany({ orderBy: { name: "asc" } }),
  ]);

  if (!expense) notFound();

  const serialized = {
    id: expense.id,
    specification: expense.specification,
    date: toDateInputValue(expense.date),
    amount: expense.amount.toString(),
    expenseCategoryId: expense.expenseCategoryId,
    notes: expense.notes ?? "",
  };

  const today = toDateInputValue(new Date());

  return (
    <div className="max-w-lg">
      <div className="mb-6">
        <Link
          href={`/periods/${periodId}/expenses`}
          className="text-sm text-[#5a5a5a] hover:text-[#e5e5e5] transition-colors"
        >
          ← Expenses
        </Link>
        <h1 className="text-2xl font-semibold text-[#e5e5e5] mt-2">
          Edit Expense
        </h1>
        <p className="text-sm text-[#8a8a8a] mt-1">{expense.specification}</p>
      </div>

      <div className="bg-[#252525] rounded-xl border border-white/[0.07] p-6">
        <ExpenseForm
          periodId={periodId}
          categories={categories}
          today={today}
          expense={serialized}
        />
      </div>
    </div>
  );
}
