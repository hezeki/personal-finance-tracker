"use client";

import { useActionState, useRef, useEffect } from "react";
import { createExpense, updateExpense } from "@/lib/actions/expenses";
import type { ExpenseFormState } from "@/lib/actions/expenses";

type Category = { id: number; name: string };

type ExpenseDefaults = {
  id: number;
  specification: string;
  date: string;
  amount: string;
  expenseCategoryId: number;
  notes: string;
};

type Props = {
  periodId: number;
  categories: Category[];
  today: string;
  expense?: ExpenseDefaults;
};

const inputClass =
  "block w-full rounded-lg border border-white/[0.1] bg-[#2a2a2a] px-3 py-2 text-sm text-[#e5e5e5] placeholder-[#5a5a5a] focus:border-[#57D978]/50 focus:outline-none focus:ring-1 focus:ring-[#57D978]/20";
const labelClass = "block text-xs font-medium text-[#8a8a8a] mb-1";
const errorClass = "mt-1 text-xs text-red-400";

export function ExpenseForm({ periodId, categories, today, expense }: Props) {
  const action = expense
    ? updateExpense.bind(null, expense.id, periodId)
    : createExpense.bind(null, periodId);

  const [state, formAction, pending] = useActionState<ExpenseFormState, FormData>(
    action,
    null
  );

  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!expense && state === null) formRef.current?.reset();
  }, [state, expense]);

  return (
    <form ref={formRef} action={formAction} className="space-y-3">
      {state?.errors?._form && (
        <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
          {state.errors._form[0]}
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="sm:col-span-2">
          <label className={labelClass}>Specification</label>
          <input
            name="specification"
            type="text"
            placeholder="e.g. Tesco grocery run"
            defaultValue={expense?.specification}
            className={inputClass}
          />
          {state?.errors?.specification && (
            <p className={errorClass}>{state.errors.specification[0]}</p>
          )}
        </div>

        <div>
          <label className={labelClass}>Date</label>
          <input
            name="date"
            type="date"
            defaultValue={expense?.date ?? today}
            className={inputClass}
          />
          {state?.errors?.date && (
            <p className={errorClass}>{state.errors.date[0]}</p>
          )}
        </div>

        <div>
          <label className={labelClass}>Amount ($)</label>
          <input
            name="amount"
            type="number"
            step="0.01"
            placeholder="0.00"
            defaultValue={expense?.amount}
            className={inputClass}
          />
          <p className="mt-0.5 text-xs text-[#5a5a5a]">
            Use negative for refunds/cashback.
          </p>
          {state?.errors?.amount && (
            <p className={errorClass}>{state.errors.amount[0]}</p>
          )}
        </div>

        <div>
          <label className={labelClass}>Category</label>
          {categories.length === 0 ? (
            <p className="text-xs text-amber-400">
              No categories yet.{" "}
              <a href="/categories" className="underline hover:text-amber-300">
                Create some first.
              </a>
            </p>
          ) : (
            <select
              name="expenseCategoryId"
              defaultValue={expense?.expenseCategoryId}
              className={inputClass}
            >
              <option value="">Select category…</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          )}
          {state?.errors?.expenseCategoryId && (
            <p className={errorClass}>{state.errors.expenseCategoryId[0]}</p>
          )}
        </div>

        <div>
          <label className={labelClass}>Notes (optional)</label>
          <input
            name="notes"
            type="text"
            placeholder="Any details…"
            defaultValue={expense?.notes}
            className={inputClass}
          />
        </div>
      </div>

      <div className="flex gap-2 pt-1">
        <button
          type="submit"
          disabled={pending || categories.length === 0}
          className="bg-[#57D978] text-gray-900 px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#4ac96a] disabled:opacity-60 transition-colors"
        >
          {pending
            ? expense
              ? "Saving…"
              : "Adding…"
            : expense
            ? "Save Changes"
            : "Add Expense"}
        </button>
        {expense && (
          <a
            href={`/periods/${periodId}/expenses`}
            className="px-4 py-2 rounded-lg text-sm font-medium text-[#8a8a8a] hover:text-[#e5e5e5] hover:bg-white/[0.05] transition-colors"
          >
            Cancel
          </a>
        )}
      </div>
    </form>
  );
}
