"use client";

import { useActionState } from "react";
import { createPeriod, updatePeriod } from "@/lib/actions/periods";
import type { PeriodFormState } from "@/lib/actions/periods";

type Period = {
  id: number;
  name: string;
  startDate: string;
  endDate: string;
  granularity: "DAYS" | "WEEKS" | "MONTHS";
  netFundsStart: string;
};

type Props = {
  period?: Period;
};

const inputClass =
  "block w-full rounded-lg border border-white/[0.1] bg-[#2a2a2a] px-3 py-2 text-sm text-[#e5e5e5] placeholder-[#5a5a5a] focus:border-[#57D978]/50 focus:outline-none focus:ring-1 focus:ring-[#57D978]/20";

const labelClass = "block text-sm font-medium text-[#8a8a8a] mb-1";

const errorClass = "mt-1 text-xs text-red-400";

export function PeriodForm({ period }: Props) {
  const action = period
    ? updatePeriod.bind(null, period.id)
    : createPeriod;

  const [state, formAction, pending] = useActionState<PeriodFormState, FormData>(
    action,
    null
  );

  return (
    <form action={formAction} className="space-y-5">
      {state?.errors?._form && (
        <div className="rounded-lg bg-red-500/10 border border-red-500/20 px-4 py-3 text-sm text-red-400">
          {state.errors._form[0]}
        </div>
      )}

      <div>
        <label htmlFor="name" className={labelClass}>
          Period Name
        </label>
        <input
          id="name"
          name="name"
          type="text"
          placeholder="e.g. Summer 2026"
          defaultValue={period?.name}
          className={inputClass}
        />
        {state?.errors?.name && (
          <p className={errorClass}>{state.errors.name[0]}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="startDate" className={labelClass}>
            Start Date
          </label>
          <input
            id="startDate"
            name="startDate"
            type="date"
            defaultValue={period?.startDate}
            className={inputClass}
          />
          {state?.errors?.startDate && (
            <p className={errorClass}>{state.errors.startDate[0]}</p>
          )}
        </div>

        <div>
          <label htmlFor="endDate" className={labelClass}>
            End Date
          </label>
          <input
            id="endDate"
            name="endDate"
            type="date"
            defaultValue={period?.endDate}
            className={inputClass}
          />
          {state?.errors?.endDate && (
            <p className={errorClass}>{state.errors.endDate[0]}</p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="granularity" className={labelClass}>
          Granularity
        </label>
        <select
          id="granularity"
          name="granularity"
          defaultValue={period?.granularity ?? "WEEKS"}
          className={inputClass}
        >
          <option value="WEEKS">Weekly</option>
          <option value="MONTHS">Monthly</option>
          <option value="DAYS">Daily</option>
        </select>
        {state?.errors?.granularity && (
          <p className={errorClass}>{state.errors.granularity[0]}</p>
        )}
      </div>

      <div>
        <label htmlFor="netFundsStart" className={labelClass}>
          Net Funds Starting Balance ($)
        </label>
        <input
          id="netFundsStart"
          name="netFundsStart"
          type="number"
          step="0.01"
          min="0"
          placeholder="0.00"
          defaultValue={period?.netFundsStart}
          className={inputClass}
        />
        <p className="mt-1 text-xs text-[#5a5a5a]">
          Total money available for this period.
        </p>
        {state?.errors?.netFundsStart && (
          <p className={errorClass}>{state.errors.netFundsStart[0]}</p>
        )}
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={pending}
          className="bg-[#57D978] text-gray-900 px-5 py-2 rounded-lg text-sm font-medium hover:bg-[#4ac96a] disabled:opacity-60 transition-colors"
        >
          {pending
            ? period
              ? "Saving…"
              : "Creating…"
            : period
            ? "Save Changes"
            : "Create Period"}
        </button>
        <a
          href={period ? `/periods/${period.id}` : "/periods"}
          className="px-5 py-2 rounded-lg text-sm font-medium text-[#8a8a8a] hover:text-[#e5e5e5] hover:bg-white/[0.05] transition-colors"
        >
          Cancel
        </a>
      </div>
    </form>
  );
}
