"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { z } from "zod";

export type CategoryFormState = {
  errors?: { name?: string[]; _form?: string[] };
} | null;

const DEFAULT_CATEGORIES = [
  "Grocery/Food",
  "Miscellaneous",
  "Leftover/Fun",
  "Obligatory",
];

export async function createExpenseCategory(
  _prevState: CategoryFormState,
  formData: FormData
): Promise<CategoryFormState> {
  const result = z
    .object({ name: z.string().min(1, "Name is required") })
    .safeParse({ name: formData.get("name") });

  if (!result.success) {
    return { errors: z.flattenError(result.error).fieldErrors };
  }

  try {
    await prisma.expenseCategory.create({ data: { name: result.data.name } });
  } catch {
    return {
      errors: { _form: ["That category name is already in use."] },
    };
  }

  revalidatePath("/categories");
  return null;
}

export async function deleteExpenseCategory(
  formData: FormData
): Promise<void> {
  const id = parseInt(formData.get("id") as string, 10);
  if (isNaN(id)) return;

  // Guard: don't delete if expenses are using it
  const count = await prisma.expense.count({ where: { expenseCategoryId: id } });
  if (count > 0) return; // silently skip; UI already warns

  await prisma.expenseCategory.delete({ where: { id } });
  revalidatePath("/categories");
}

export async function seedDefaultCategories(): Promise<void> {
  for (const name of DEFAULT_CATEGORIES) {
    await prisma.expenseCategory
      .create({ data: { name } })
      .catch(() => {}); // skip if already exists
  }
  revalidatePath("/categories");
}
