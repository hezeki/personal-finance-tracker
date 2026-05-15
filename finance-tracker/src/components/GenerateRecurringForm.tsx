"use client";

import { useActionState } from "react";
import { generateExpensesForPeriod } from "@/lib/actions/recurringCharges";
import type { GenerateFormState } from "@/lib/actions/recurringCharges";

type Category = { id: number; name: string };

type Props = {
  periodId: number;
  categories: Category[];
};

const inputClass =
  "rounded-lg border border-white/[0.1] bg-[#2a2a2a] px-3 py-2 text-sm text-[#e5e5e5] focus:border-[#57D978]/50 focus:outline-none focus:ring-1 focus:ring-[#57D978]/20";

export function GenerateRecurringForm({ periodId, categories }: Props) {
  const boundAction = generateExpensesForPeriod.bind(null, periodId);
  const [state, formAction, pending] = useActionState<GenerateFormState, FormData>(
    boundAction,
    null
  );

  return (
    <form action={formAction} className="flex flex-wrap items-end gap-3">
      {state?.errors?._form && (
        <p className="w-full text-xs text-red-400">{state.errors._form[0]}</p>
      )}

      {state?.generated !== undefined && (
        <p className="w-full text-xs text-[#57D978]">
          {state.generated === 0
            ? "No new expenses to generate."
            : `Generated ${state.generated} expense${state.generated === 1 ? "" : "s"}.`}
        </p>
      )}

      <div className="flex-1 min-w-40">
        <label className="block text-xs font-medium text-[#8a8a8a] mb-1">
          Expense Category
        </label>
        {categories.length === 0 ? (
          <p className="text-xs text-[#5a5a5a] italic">
            No categories exist yet.
          </p>
        ) : (
          <select name="expenseCategoryId" className={`${inputClass} w-full`}>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        )}
        {state?.errors?.expenseCategoryId && (
          <p className="mt-1 text-xs text-red-400">
            {state.errors.expenseCategoryId[0]}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={pending || categories.length === 0}
        className="bg-[#57D978] text-gray-900 px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#4ac96a] disabled:opacity-60 transition-colors"
      >
        {pending ? "Generating…" : "Generate"}
      </button>
    </form>
  );
}
