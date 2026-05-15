"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

export type PeriodFormState = {
  errors?: {
    name?: string[];
    startDate?: string[];
    endDate?: string[];
    granularity?: string[];
    netFundsStart?: string[];
    _form?: string[];
  };
} | null;

export type FundCategoryFormState = {
  errors?: {
    name?: string[];
    startingBalance?: string[];
    weeklyReplenishment?: string[];
    _form?: string[];
  };
} | null;

const PeriodSchema = z.object({
  name: z.string().min(1, "Name is required"),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
  granularity: z.enum(["DAYS", "WEEKS", "MONTHS"], {
    message: "Granularity is required",
  }),
  netFundsStart: z.string().min(1, "Net Funds starting balance is required"),
});

const FundCategorySchema = z.object({
  name: z.string().min(1, "Name is required"),
  startingBalance: z.string().min(1, "Starting balance is required"),
  weeklyReplenishment: z.string().optional(),
});

function parseMoney(value: string): number | null {
  const n = parseFloat(value);
  return isNaN(n) ? null : n;
}

export async function createPeriod(
  _prevState: PeriodFormState,
  formData: FormData
): Promise<PeriodFormState> {
  const raw = {
    name: formData.get("name"),
    startDate: formData.get("startDate"),
    endDate: formData.get("endDate"),
    granularity: formData.get("granularity"),
    netFundsStart: formData.get("netFundsStart"),
  };

  const result = PeriodSchema.safeParse(raw);
  if (!result.success) {
    return { errors: z.flattenError(result.error).fieldErrors };
  }

  const { name, startDate, endDate, granularity, netFundsStart } = result.data;

  if (new Date(startDate) >= new Date(endDate)) {
    return { errors: { endDate: ["End date must be after start date"] } };
  }

  const netFunds = parseMoney(netFundsStart);
  if (netFunds === null || netFunds < 0) {
    return { errors: { netFundsStart: ["Must be a valid positive number"] } };
  }

  let periodId: number;
  try {
    const period = await prisma.period.create({
      data: {
        name,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        granularity,
        netFundsStart: netFunds,
        fundCategories: {
          create: {
            name: "Net Funds",
            startingBalance: netFunds,
            isNetFunds: true,
          },
        },
      },
    });
    periodId = period.id;
  } catch {
    return { errors: { _form: ["Failed to create period. Please try again."] } };
  }

  revalidatePath("/periods");
  redirect(`/periods/${periodId}`);
}

export async function updatePeriod(
  id: number,
  _prevState: PeriodFormState,
  formData: FormData
): Promise<PeriodFormState> {
  const raw = {
    name: formData.get("name"),
    startDate: formData.get("startDate"),
    endDate: formData.get("endDate"),
    granularity: formData.get("granularity"),
    netFundsStart: formData.get("netFundsStart"),
  };

  const result = PeriodSchema.safeParse(raw);
  if (!result.success) {
    return { errors: z.flattenError(result.error).fieldErrors };
  }

  const { name, startDate, endDate, granularity, netFundsStart } = result.data;

  if (new Date(startDate) >= new Date(endDate)) {
    return { errors: { endDate: ["End date must be after start date"] } };
  }

  const netFunds = parseMoney(netFundsStart);
  if (netFunds === null || netFunds < 0) {
    return { errors: { netFundsStart: ["Must be a valid positive number"] } };
  }

  try {
    await prisma.$transaction([
      prisma.period.update({
        where: { id },
        data: {
          name,
          startDate: new Date(startDate),
          endDate: new Date(endDate),
          granularity,
          netFundsStart: netFunds,
        },
      }),
      // Keep Net Funds starting balance in sync with the period's netFundsStart
      prisma.fundCategory.updateMany({
        where: { periodId: id, isNetFunds: true },
        data: { startingBalance: netFunds },
      }),
    ]);
  } catch {
    return { errors: { _form: ["Failed to update period. Please try again."] } };
  }

  revalidatePath(`/periods/${id}`);
  revalidatePath("/periods");
  redirect(`/periods/${id}`);
}

export async function deletePeriod(formData: FormData): Promise<void> {
  const id = parseInt(formData.get("id") as string, 10);
  if (isNaN(id)) return;

  await prisma.period.delete({ where: { id } });
  revalidatePath("/periods");
  redirect("/periods");
}

export async function addFundCategory(
  periodId: number,
  _prevState: FundCategoryFormState,
  formData: FormData
): Promise<FundCategoryFormState> {
  const raw = {
    name: formData.get("name"),
    startingBalance: formData.get("startingBalance"),
    weeklyReplenishment: (formData.get("weeklyReplenishment") as string) || undefined,
  };

  const result = FundCategorySchema.safeParse(raw);
  if (!result.success) {
    return { errors: z.flattenError(result.error).fieldErrors };
  }

  const { name, startingBalance, weeklyReplenishment } = result.data;

  const balance = parseMoney(startingBalance);
  if (balance === null || balance < 0) {
    return { errors: { startingBalance: ["Must be a valid positive number"] } };
  }

  const replenishment =
    weeklyReplenishment && weeklyReplenishment.trim() !== ""
      ? parseMoney(weeklyReplenishment)
      : null;

  if (replenishment !== null && replenishment < 0) {
    return {
      errors: { weeklyReplenishment: ["Must be a positive number if provided"] },
    };
  }

  try {
    await prisma.fundCategory.create({
      data: {
        periodId,
        name,
        startingBalance: balance,
        weeklyReplenishment: replenishment,
        isNetFunds: false,
      },
    });
  } catch {
    return { errors: { _form: ["Failed to add fund category. The name may already be in use for this period."] } };
  }

  revalidatePath(`/periods/${periodId}`);
  return null;
}

export async function deleteFundCategory(formData: FormData): Promise<void> {
  const id = parseInt(formData.get("id") as string, 10);
  const periodId = parseInt(formData.get("periodId") as string, 10);
  if (isNaN(id) || isNaN(periodId)) return;

  await prisma.fundCategory.delete({ where: { id, isNetFunds: false } });
  revalidatePath(`/periods/${periodId}`);
}
