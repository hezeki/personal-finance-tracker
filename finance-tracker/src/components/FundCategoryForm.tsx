"use client";

import { useActionState } from "react";
import { addFundCategory } from "@/lib/actions/periods";
import type { FundCategoryFormState } from "@/lib/actions/periods";

type Props = { periodId: number };

const inputClass =
  "block w-full rounded-lg border border-white/[0.1] bg-[#2a2a2a] px-3 py-2 text-sm text-[#e5e5e5] placeholder-[#5a5a5a] focus:border-[#57D978]/50 focus:outline-none focus:ring-1 focus:ring-[#57D978]/20";

export function FundCategoryForm({ periodId }: Props) {
  const action = addFundCategory.bind(null, periodId);
  const [state, formAction, pending] = useActionState<
    FundCategoryFormState,
    FormData
  >(action, null);

  return (
    <form action={formAction} className="mt-4 space-y-3">
      {state?.errors?._form && (
        <p className="text-xs text-red-400">{state.errors._form[0]}</p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <input
            name="name"
            type="text"
            placeholder="Fund name"
            className={inputClass}
          />
          {state?.errors?.name && (
            <p className="mt-1 text-xs text-red-400">{state.errors.name[0]}</p>
          )}
        </div>

        <div>
          <input
            name="startingBalance"
            type="number"
            step="0.01"
            min="0"
            placeholder="Starting balance ($)"
            className={inputClass}
          />
          {state?.errors?.startingBalance && (
            <p className="mt-1 text-xs text-red-400">
              {state.errors.startingBalance[0]}
            </p>
          )}
        </div>

        <div>
          <input
            name="weeklyReplenishment"
            type="number"
            step="0.01"
            min="0"
            placeholder="Weekly replenishment (optional)"
            className={inputClass}
          />
          {state?.errors?.weeklyReplenishment && (
            <p className="mt-1 text-xs text-red-400">
              {state.errors.weeklyReplenishment[0]}
            </p>
          )}
        </div>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="bg-[#57D978] text-gray-900 px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#4ac96a] disabled:opacity-60 transition-colors"
      >
        {pending ? "Adding…" : "+ Add Fund"}
      </button>
    </form>
  );
}
