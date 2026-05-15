import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { AddBudgetCategoryForm } from "@/components/AddBudgetCategoryForm";

type Props = { params: Promise<{ id: string }> };

export default async function EditBudgetCategoryPage({ params }: Props) {
  const { id: rawId } = await params;
  const id = parseInt(rawId, 10);
  if (isNaN(id)) notFound();

  const bc = await prisma.budgetCategory.findUnique({ where: { id } });
  if (!bc) notFound();

  const serialized = {
    id: bc.id,
    name: bc.name,
    allocation: bc.allocation.toString(),
    timeframe: bc.timeframe,
  };

  return (
    <div className="max-w-lg">
      <div className="mb-6">
        <Link
          href="/budget-categories"
          className="text-sm text-[#5a5a5a] hover:text-[#e5e5e5] transition-colors"
        >
          ← Budget Categories
        </Link>
        <h1 className="text-2xl font-semibold text-[#e5e5e5] mt-2">
          Edit Budget Category
        </h1>
        <p className="text-sm text-[#8a8a8a] mt-1">{bc.name}</p>
      </div>

      <div className="bg-[#252525] rounded-xl border border-white/[0.07] p-6">
        <AddBudgetCategoryForm budgetCategory={serialized} />
      </div>
    </div>
  );
}
