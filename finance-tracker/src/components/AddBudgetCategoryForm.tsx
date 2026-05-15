"use client";

import { useActionState, useRef, useEffect } from "react";
import { createBudgetCategory, updateBudgetCategory } from "@/lib/actions/budgetCategories";
import type { BudgetCategoryFormState } from "@/lib/actions/budgetCategories";

type BudgetCategory = {
  id: number;
  name: string;
  allocation: string;
  timeframe: "WEEKLY" | "MONTHLY";
};

type Props = {
  budgetCategory?: BudgetCategory;
};

const inputClass =
  "block w-full rounded-lg border border-white/[0.1] bg-[#2a2a2a] px-3 py-2 text-sm text-[#e5e5e5] placeholder-[#5a5a5a] focus:border-[#57D978]/50 focus:outline-none focus:ring-1 focus:ring-[#57D978]/20";
const labelClass = "block text-xs font-medium text-[#8a8a8a] mb-1";
const errorClass = "mt-1 text-xs text-red-400";

export function AddBudgetCategoryForm({ budgetCategory }: Props) {
  const action = budgetCategory
    ? updateBudgetCategory.bind(null, budgetCategory.id)
    : createBudgetCategory;

  const [state, formAction, pending] = useActionState<
    BudgetCategoryFormState,
    FormData
  >(action, null);

  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!budgetCategory && state === null) formRef.current?.reset();
  }, [state, budgetCategory]);

  return (
    <form ref={formRef} action={formAction} className="space-y-3">
      {state?.errors?._form && (
        <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
          {state.errors._form[0]}
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className={labelClass}>Name</label>
          <input
            name="name"
            type="text"
            placeholder="e.g. Groceries"
            defaultValue={budgetCategory?.name}
            className={inputClass}
          />
          {state?.errors?.name && (
            <p className={errorClass}>{state.errors.name[0]}</p>
          )}
        </div>

        <div>
          <label className={labelClass}>Allocation ($)</label>
          <input
            name="allocation"
            type="number"
            step="0.01"
            min="0"
            placeholder="0.00"
            defaultValue={budgetCategory?.allocation}
            className={inputClass}
          />
          {state?.errors?.allocation && (
            <p className={errorClass}>{state.errors.allocation[0]}</p>
          )}
        </div>

        <div>
          <label className={labelClass}>Timeframe</label>
          <select
            name="timeframe"
            defaultValue={budgetCategory?.timeframe ?? "WEEKLY"}
            className={inputClass}
          >
            <option value="WEEKLY">Weekly</option>
            <option value="MONTHLY">Monthly</option>
          </select>
          {state?.errors?.timeframe && (
            <p className={errorClass}>{state.errors.timeframe[0]}</p>
          )}
        </div>
      </div>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={pending}
          className="bg-[#57D978] text-gray-900 px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#4ac96a] disabled:opacity-60 transition-colors"
        >
          {pending
            ? budgetCategory ? "Saving…" : "Adding…"
            : budgetCategory ? "Save Changes" : "+ Add Budget Category"}
        </button>
        {budgetCategory && (
          <a
            href="/budget-categories"
            className="px-4 py-2 rounded-lg text-sm font-medium text-[#8a8a8a] hover:text-[#e5e5e5] hover:bg-white/[0.05] transition-colors"
          >
            Cancel
          </a>
        )}
      </div>
    </form>
  );
}
