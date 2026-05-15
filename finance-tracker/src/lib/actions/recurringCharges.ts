"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDueDates } from "@/lib/recurringUtils";

export type RecurringChargeFormState = {
  errors?: {
    name?: string[];
    amount?: string[];
    recurrenceType?: string[];
    recurrenceDay?: string[];
    _form?: string[];
  };
} | null;

export type GenerateFormState = {
  errors?: { expenseCategoryId?: string[]; _form?: string[] };
  generated?: number;
} | null;

const RecurringChargeSchema = z.object({
  name: z.string().min(1, "Name is required"),
  amount: z.string().min(1, "Amount is required"),
  recurrenceType: z.enum(["MONTHLY", "WEEKLY"]),
  recurrenceDay: z.string().min(1, "Day is required"),
});

export async function createRecurringCharge(
  _prevState: RecurringChargeFormState,
  formData: FormData
): Promise<RecurringChargeFormState> {
  const result = RecurringChargeSchema.safeParse({
    name: formData.get("name"),
    amount: formData.get("amount"),
    recurrenceType: formData.get("recurrenceType"),
    recurrenceDay: formData.get("recurrenceDay"),
  });

  if (!result.success) {
    return { errors: z.flattenError(result.error).fieldErrors };
  }

  const amount = parseFloat(result.data.amount);
  if (isNaN(amount)) {
    return { errors: { amount: ["Must be a valid number"] } };
  }

  const recurrenceDay = parseInt(result.data.recurrenceDay, 10);
  if (isNaN(recurrenceDay)) {
    return { errors: { recurrenceDay: ["Must be a valid number"] } };
  }

  if (
    result.data.recurrenceType === "MONTHLY" &&
    (recurrenceDay < 1 || recurrenceDay > 28)
  ) {
    return { errors: { recurrenceDay: ["Must be 1–28 for monthly charges"] } };
  }
  if (
    result.data.recurrenceType === "WEEKLY" &&
    (recurrenceDay < 0 || recurrenceDay > 6)
  ) {
    return {
      errors: { recurrenceDay: ["Must be 0–6 (Sun–Sat) for weekly charges"] },
    };
  }

  try {
    await prisma.recurringCharge.create({
      data: {
        name: result.data.name,
        amount,
        recurrenceType: result.data.recurrenceType,
        recurrenceDay,
        isActive: true,
      },
    });
  } catch {
    return { errors: { _form: ["Failed to create recurring charge."] } };
  }

  revalidatePath("/recurring-charges");
  return null;
}

export async function deleteRecurringCharge(formData: FormData): Promise<void> {
  const id = parseInt(formData.get("id") as string, 10);
  if (isNaN(id)) return;
  await prisma.recurringCharge.delete({ where: { id } });
  revalidatePath("/recurring-charges");
}

export async function toggleRecurringCharge(formData: FormData): Promise<void> {
  const id = parseInt(formData.get("id") as string, 10);
  const current = formData.get("isActive") === "true";
  if (isNaN(id)) return;
  await prisma.recurringCharge.update({
    where: { id },
    data: { isActive: !current },
  });
  revalidatePath("/recurring-charges");
}

export async function generateExpensesForPeriod(
  periodId: number,
  _prevState: GenerateFormState,
  formData: FormData
): Promise<GenerateFormState> {
  const expenseCategoryId = parseInt(
    formData.get("expenseCategoryId") as string,
    10
  );
  if (isNaN(expenseCategoryId)) {
    return { errors: { expenseCategoryId: ["Please select a category"] } };
  }

  const period = await prisma.period.findUnique({ where: { id: periodId } });
  if (!period) return { errors: { _form: ["Period not found"] } };

  const charges = await prisma.recurringCharge.findMany({
    where: { isActive: true },
  });

  const existingExpenses = await prisma.expense.findMany({
    where: { periodId, recurringChargeId: { not: null } },
    select: { recurringChargeId: true, date: true },
  });

  const existingKeys = new Set(
    existingExpenses.map(
      (e) => `${e.recurringChargeId}|${e.date.toISOString().split("T")[0]}`
    )
  );

  const toCreate: {
    periodId: number;
    specification: string;
    date: Date;
    amount: number;
    expenseCategoryId: number;
    recurringChargeId: number;
  }[] = [];

  for (const charge of charges) {
    const dueDates = getDueDates(
      charge.recurrenceType,
      charge.recurrenceDay,
      period.startDate,
      period.endDate
    );
    for (const dueDate of dueDates) {
      const dateStr = dueDate.toISOString().split("T")[0];
      if (!existingKeys.has(`${charge.id}|${dateStr}`)) {
        toCreate.push({
          periodId,
          specification: charge.name,
          date: dueDate,
          amount: parseFloat(charge.amount.toString()),
          expenseCategoryId,
          recurringChargeId: charge.id,
        });
      }
    }
  }

  if (toCreate.length > 0) {
    await prisma.expense.createMany({ data: toCreate });
  }

  revalidatePath(`/periods/${periodId}`);
  revalidatePath(`/periods/${periodId}/expenses`);
  return { generated: toCreate.length };
}

