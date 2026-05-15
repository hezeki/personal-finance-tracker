"use client";

import { useState, useRef, useEffect } from "react";
import { useActionState } from "react";
import { createRecurringCharge } from "@/lib/actions/recurringCharges";
import type { RecurringChargeFormState } from "@/lib/actions/recurringCharges";

const inputClass =
  "block w-full rounded-lg border border-white/[0.1] bg-[#2a2a2a] px-3 py-2 text-sm text-[#e5e5e5] placeholder-[#5a5a5a] focus:border-[#57D978]/50 focus:outline-none focus:ring-1 focus:ring-[#57D978]/20";
const labelClass = "block text-xs font-medium text-[#8a8a8a] mb-1";
const errorClass = "mt-1 text-xs text-red-400";

const WEEKDAY_OPTIONS = [
  { value: 0, label: "Sunday" },
  { value: 1, label: "Monday" },
  { value: 2, label: "Tuesday" },
  { value: 3, label: "Wednesday" },
  { value: 4, label: "Thursday" },
  { value: 5, label: "Friday" },
  { value: 6, label: "Saturday" },
];

export function AddRecurringChargeForm() {
  const [state, formAction, pending] = useActionState<
    RecurringChargeFormState,
    FormData
  >(createRecurringCharge, null);
  const formRef = useRef<HTMLFormElement>(null);
  const [recurrenceType, setRecurrenceType] = useState<"MONTHLY" | "WEEKLY">(
    "MONTHLY"
  );

  useEffect(() => {
    if (state === null) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="space-y-3">
      {state?.errors?._form && (
        <p className="text-xs text-red-400">{state.errors._form[0]}</p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className={labelClass}>Name</label>
          <input
            name="name"
            type="text"
            placeholder="e.g. Spotify"
            className={inputClass}
          />
          {state?.errors?.name && (
            <p className={errorClass}>{state.errors.name[0]}</p>
          )}
        </div>

        <div>
          <label className={labelClass}>Amount ($)</label>
          <input
            name="amount"
            type="number"
            step="0.01"
            placeholder="0.00"
            className={inputClass}
          />
          {state?.errors?.amount && (
            <p className={errorClass}>{state.errors.amount[0]}</p>
          )}
        </div>

        <div>
          <label className={labelClass}>Recurrence</label>
          <select
            name="recurrenceType"
            value={recurrenceType}
            onChange={(e) =>
              setRecurrenceType(e.target.value as "MONTHLY" | "WEEKLY")
            }
            className={inputClass}
          >
            <option value="MONTHLY">Monthly</option>
            <option value="WEEKLY">Weekly</option>
          </select>
          {state?.errors?.recurrenceType && (
            <p className={errorClass}>{state.errors.recurrenceType[0]}</p>
          )}
        </div>

        <div>
          {recurrenceType === "MONTHLY" ? (
            <>
              <label className={labelClass}>Day of Month (1–28)</label>
              <input
                name="recurrenceDay"
                type="number"
                min="1"
                max="28"
                placeholder="1"
                className={inputClass}
              />
            </>
          ) : (
            <>
              <label className={labelClass}>Day of Week</label>
              <select name="recurrenceDay" className={inputClass}>
                {WEEKDAY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </>
          )}
          {state?.errors?.recurrenceDay && (
            <p className={errorClass}>{state.errors.recurrenceDay[0]}</p>
          )}
        </div>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="bg-[#57D978] text-gray-900 px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#4ac96a] disabled:opacity-60 transition-colors"
      >
        {pending ? "Adding…" : "+ Add Recurring Charge"}
      </button>
    </form>
  );
}
