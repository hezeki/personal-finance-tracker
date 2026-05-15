"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

export type ExpenseFormState = {
  errors?: {
    specification?: string[];
    date?: string[];
    amount?: string[];
    expenseCategoryId?: string[];
    notes?: string[];
    _form?: string[];
  };
} | null;

const ExpenseSchema = z.object({
  specification: z.string().min(1, "Specification is required"),
  date: z.string().min(1, "Date is required"),
  amount: z.string().min(1, "Amount is required"),
  expenseCategoryId: z.string().min(1, "Category is required"),
  notes: z.string().optional(),
});

function parseExpenseFields(raw: Record<string, FormDataEntryValue | null | undefined>) {
  return ExpenseSchema.safeParse(raw);
}

export async function createExpense(
  periodId: number,
  _prevState: ExpenseFormState,
  formData: FormData
): Promise<ExpenseFormState> {
  const raw = {
    specification: formData.get("specification"),
    date: formData.get("date"),
    amount: formData.get("amount"),
    expenseCategoryId: formData.get("expenseCategoryId"),
    notes: formData.get("notes") || undefined,
  };

  const result = parseExpenseFields(raw);
  if (!result.success) {
    return { errors: z.flattenError(result.error).fieldErrors };
  }

  const { specification, date, amount, expenseCategoryId, notes } =
    result.data;

  const parsedAmount = parseFloat(amount);
  if (isNaN(parsedAmount)) {
    return { errors: { amount: ["Must be a valid number"] } };
  }

  const catId = parseInt(expenseCategoryId, 10);
  if (isNaN(catId)) {
    return { errors: { expenseCategoryId: ["Invalid category"] } };
  }

  try {
    await prisma.expense.create({
      data: {
        periodId,
        specification,
        date: new Date(date),
        amount: parsedAmount,
        notes: notes || null,
        expenseCategoryId: catId,
      },
    });
  } catch {
    return { errors: { _form: ["Failed to save expense. Please try again."] } };
  }

  revalidatePath(`/periods/${periodId}/expenses`);
  return null;
}

export async function updateExpense(
  expenseId: number,
  periodId: number,
  _prevState: ExpenseFormState,
  formData: FormData
): Promise<ExpenseFormState> {
  const raw = {
    specification: formData.get("specification"),
    date: formData.get("date"),
    amount: formData.get("amount"),
    expenseCategoryId: formData.get("expenseCategoryId"),
    notes: formData.get("notes") || undefined,
  };

  const result = parseExpenseFields(raw);
  if (!result.success) {
    return { errors: z.flattenError(result.error).fieldErrors };
  }

  const { specification, date, amount, expenseCategoryId, notes } =
    result.data;

  const parsedAmount = parseFloat(amount);
  if (isNaN(parsedAmount)) {
    return { errors: { amount: ["Must be a valid number"] } };
  }

  const catId = parseInt(expenseCategoryId, 10);
  if (isNaN(catId)) {
    return { errors: { expenseCategoryId: ["Invalid category"] } };
  }

  try {
    await prisma.expense.update({
      where: { id: expenseId },
      data: {
        specification,
        date: new Date(date),
        amount: parsedAmount,
        notes: notes || null,
        expenseCategoryId: catId,
      },
    });
  } catch {
    return { errors: { _form: ["Failed to update expense. Please try again."] } };
  }

  revalidatePath(`/periods/${periodId}/expenses`);
  redirect(`/periods/${periodId}/expenses`);
}

export async function deleteExpense(formData: FormData): Promise<void> {
  const id = parseInt(formData.get("id") as string, 10);
  const periodId = parseInt(formData.get("periodId") as string, 10);
  if (isNaN(id) || isNaN(periodId)) return;

  await prisma.expense.delete({ where: { id } });
  revalidatePath(`/periods/${periodId}/expenses`);
}
