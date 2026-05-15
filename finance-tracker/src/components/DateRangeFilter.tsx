"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import Link from "next/link";

type Props = { basePath: string };

const inputClass =
  "rounded-lg border border-white/[0.1] bg-[#2a2a2a] px-3 py-2 text-sm text-[#e5e5e5] focus:border-[#57D978]/50 focus:outline-none focus:ring-1 focus:ring-[#57D978]/20";

export function DateRangeFilter({ basePath }: Props) {
  const router = useRouter();
  const params = useSearchParams();
  const [from, setFrom] = useState(params.get("from") ?? "");
  const [to, setTo] = useState(params.get("to") ?? "");

  const isActive = params.has("from") || params.has("to");

  function handleApply(e: React.FormEvent) {
    e.preventDefault();
    const sp = new URLSearchParams();
    if (from) sp.set("from", from);
    if (to) sp.set("to", to);
    const qs = sp.toString();
    router.push(qs ? `${basePath}?${qs}` : basePath);
  }

  return (
    <form onSubmit={handleApply} className="flex flex-wrap items-end gap-3">
      <div>
        <label className="block text-xs font-medium text-[#5a5a5a] mb-1">
          From
        </label>
        <input
          type="date"
          value={from}
          onChange={(e) => setFrom(e.target.value)}
          className={inputClass}
        />
      </div>
      <div>
        <label className="block text-xs font-medium text-[#5a5a5a] mb-1">
          To
        </label>
        <input
          type="date"
          value={to}
          onChange={(e) => setTo(e.target.value)}
          className={inputClass}
        />
      </div>
      <button
        type="submit"
        className="bg-[#57D978] text-gray-900 px-3 py-2 rounded-lg text-sm font-medium hover:bg-[#4ac96a] transition-colors"
      >
        Apply
      </button>
      {isActive && (
        <Link
          href={basePath}
          className="px-3 py-2 text-sm text-[#8a8a8a] hover:text-[#e5e5e5] transition-colors"
          onClick={() => { setFrom(""); setTo(""); }}
        >
          Clear
        </Link>
      )}
    </form>
  );
}
