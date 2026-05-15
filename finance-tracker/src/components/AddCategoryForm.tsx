"use client";

import { useActionState, useRef, useEffect } from "react";
import { createExpenseCategory } from "@/lib/actions/categories";
import type { CategoryFormState } from "@/lib/actions/categories";

const inputClass =
  "block w-full rounded-lg border border-white/[0.1] bg-[#2a2a2a] px-3 py-2 text-sm text-[#e5e5e5] placeholder-[#5a5a5a] focus:border-[#57D978]/50 focus:outline-none focus:ring-1 focus:ring-[#57D978]/20";

export function AddCategoryForm() {
  const [state, formAction, pending] = useActionState<CategoryFormState, FormData>(
    createExpenseCategory,
    null
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state === null) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="flex gap-2">
      <div className="flex-1">
        <input
          name="name"
          type="text"
          placeholder="e.g. Transportation"
          className={inputClass}
        />
        {state?.errors?.name && (
          <p className="mt-1 text-xs text-red-400">{state.errors.name[0]}</p>
        )}
        {state?.errors?._form && (
          <p className="mt-1 text-xs text-red-400">{state.errors._form[0]}</p>
        )}
      </div>
      <button
        type="submit"
        disabled={pending}
        className="bg-[#57D978] text-gray-900 px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#4ac96a] disabled:opacity-60 transition-colors whitespace-nowrap"
      >
        {pending ? "Adding…" : "+ Add"}
      </button>
    </form>
  );
}
