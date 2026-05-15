"use client";

import { useState, useEffect } from "react";
import { useActionState } from "react";
import { setExpenseCategoryBudget } from "@/lib/actions/budgetCategories";
import type { BudgetLinkState } from "@/lib/actions/budgetCategories";

type BudgetOption = { id: number; label: string };

type Props = {
  categoryId: number;
  currentBudgetCategoryId: number | null;
  options: BudgetOption[];
};

export function BudgetLinkForm({ categoryId, currentBudgetCategoryId, options }: Props) {
  const [state, formAction, isPending] = useActionState<BudgetLinkState, FormData>(
    setExpenseCategoryBudget,
    null
  );

  const [value, setValue] = useState(String(currentBudgetCategoryId ?? ""));

  // Sync when the server re-renders with fresh data after a save
  useEffect(() => {
    setValue(String(currentBudgetCategoryId ?? ""));
  }, [currentBudgetCategoryId]);

  return (
    <form action={formAction} className="flex justify-center">
      <input type="hidden" name="categoryId" value={String(categoryId)} />
      <div className="flex gap-1 items-center">
        <select
          name="budgetCategoryId"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="text-xs rounded-lg border border-white/[0.1] bg-[#2a2a2a] px-2 py-1 text-[#e5e5e5] focus:border-[#57D978]/50 focus:outline-none"
        >
          <option value="">— none —</option>
          {options.map((opt) => (
            <option key={opt.id} value={String(opt.id)}>
              {opt.label}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={isPending}
          className="text-xs text-[#8a8a8a] hover:text-[#57D978] px-1.5 py-1 transition-colors disabled:opacity-40"
          title="Save link"
        >
          {isPending ? "…" : state?.ok ? "✓" : state?.error ? "!" : "Set"}
        </button>
      </div>
    </form>
  );
}
