"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

export type BudgetCategoryFormState = {
  errors?: {
    name?: string[];
    allocation?: string[];
    timeframe?: string[];
    _form?: string[];
  };
} | null;

const BudgetCategorySchema = z.object({
  name: z.string().min(1, "Name is required"),
  allocation: z.string().min(1, "Allocation is required"),
  timeframe: z.enum(["WEEKLY", "MONTHLY"], { message: "Timeframe is required" }),
});

export async function createBudgetCategory(
  _prevState: BudgetCategoryFormState,
  formData: FormData
): Promise<BudgetCategoryFormState> {
  const result = BudgetCategorySchema.safeParse({
    name: formData.get("name"),
    allocation: formData.get("allocation"),
    timeframe: formData.get("timeframe"),
  });

  if (!result.success) {
    return { errors: z.flattenError(result.error).fieldErrors };
  }

  const allocation = parseFloat(result.data.allocation);
  if (isNaN(allocation) || allocation < 0) {
    return { errors: { allocation: ["Must be a valid positive number"] } };
  }

  try {
    await prisma.budgetCategory.create({
      data: {
        name: result.data.name,
        allocation,
        timeframe: result.data.timeframe,
      },
    });
  } catch {
    return { errors: { _form: ["Failed to create budget category."] } };
  }

  revalidatePath("/budget-categories");
  return null;
}

export async function updateBudgetCategory(
  id: number,
  _prevState: BudgetCategoryFormState,
  formData: FormData
): Promise<BudgetCategoryFormState> {
  const result = BudgetCategorySchema.safeParse({
    name: formData.get("name"),
    allocation: formData.get("allocation"),
    timeframe: formData.get("timeframe"),
  });

  if (!result.success) {
    return { errors: z.flattenError(result.error).fieldErrors };
  }

  const allocation = parseFloat(result.data.allocation);
  if (isNaN(allocation) || allocation < 0) {
    return { errors: { allocation: ["Must be a valid positive number"] } };
  }

  try {
    await prisma.budgetCategory.update({
      where: { id },
      data: {
        name: result.data.name,
        allocation,
        timeframe: result.data.timeframe,
      },
    });
  } catch {
    return { errors: { _form: ["Failed to update budget category."] } };
  }

  revalidatePath("/budget-categories");
  redirect("/budget-categories");
}

export async function deleteBudgetCategory(formData: FormData): Promise<void> {
  const id = parseInt(formData.get("id") as string, 10);
  if (isNaN(id)) return;

  await prisma.$transaction([
    prisma.expenseCategory.updateMany({
      where: { budgetCategoryId: id },
      data: { budgetCategoryId: null },
    }),
    prisma.budgetCategory.delete({ where: { id } }),
  ]);

  revalidatePath("/budget-categories");
  revalidatePath("/categories");
}

export async function assignBudgetCategoryToPeriod(
  periodId: number,
  formData: FormData
): Promise<void> {
  const budgetCategoryId = parseInt(
    formData.get("budgetCategoryId") as string,
    10
  );
  if (isNaN(budgetCategoryId)) return;

  await prisma.budgetCategoryPeriod
    .create({ data: { periodId, budgetCategoryId } })
    .catch(() => {});

  revalidatePath(`/periods/${periodId}`);
}

export async function removeBudgetCategoryFromPeriod(
  formData: FormData
): Promise<void> {
  const id = parseInt(formData.get("id") as string, 10);
  const periodId = parseInt(formData.get("periodId") as string, 10);
  if (isNaN(id) || isNaN(periodId)) return;

  await prisma.budgetCategoryPeriod.delete({ where: { id } });
  revalidatePath(`/periods/${periodId}`);
}

export type BudgetLinkState = { ok: boolean; error?: string } | null;

export async function setExpenseCategoryBudget(
  _prevState: BudgetLinkState,
  formData: FormData
): Promise<BudgetLinkState> {
  const categoryId = parseInt(formData.get("categoryId") as string, 10);
  const raw = formData.get("budgetCategoryId") as string;
  const budgetCategoryId = raw ? parseInt(raw, 10) : null;

  if (isNaN(categoryId)) return { ok: false, error: "Invalid category." };

  try {
    await prisma.expenseCategory.update({
      where: { id: categoryId },
      data: { budgetCategoryId: budgetCategoryId ?? null },
    });
  } catch {
    return { ok: false, error: "Failed to save." };
  }

  revalidatePath("/categories");
  return { ok: true };
}
