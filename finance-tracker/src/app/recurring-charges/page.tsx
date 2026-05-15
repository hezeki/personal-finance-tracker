import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/format";
import { DeleteButton } from "@/components/DeleteButton";
import { AddRecurringChargeForm } from "@/components/AddRecurringChargeForm";
import {
  deleteRecurringCharge,
  toggleRecurringCharge,
} from "@/lib/actions/recurringCharges";
import { WEEKDAYS } from "@/lib/recurringUtils";

export const dynamic = "force-dynamic";

function dayLabel(type: string, day: number): string {
  return type === "MONTHLY" ? `Day ${day} of month` : (WEEKDAYS[day] ?? "?");
}

export default async function RecurringChargesPage() {
  const charges = await prisma.recurringCharge.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { expenses: true } } },
  });

  return (
    <div className="max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-[#e5e5e5]">
          Recurring Charges
        </h1>
        <p className="text-sm text-[#8a8a8a] mt-0.5">
          Define charges that repeat on a schedule. Generate them into any
          period from the period detail page.
        </p>
      </div>

      <div className="bg-[#252525] border border-white/[0.07] rounded-xl divide-y divide-white/[0.06] mb-6">
        {charges.length === 0 ? (
          <p className="text-sm text-[#8a8a8a] italic px-5 py-6 text-center">
            No recurring charges yet. Add one below.
          </p>
        ) : (
          charges.map((charge) => (
            <div
              key={charge.id}
              className={`px-5 py-4 ${!charge.isActive ? "opacity-40" : ""}`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-sm font-medium text-[#e5e5e5]">
                    {charge.name}
                  </span>
                  <span className="ml-2 text-xs text-[#8a8a8a]">
                    {formatCurrency(charge.amount)} ·{" "}
                    {charge.recurrenceType === "MONTHLY" ? "monthly" : "weekly"}{" "}
                    · {dayLabel(charge.recurrenceType, charge.recurrenceDay)}
                  </span>
                  {!charge.isActive && (
                    <span className="ml-2 text-xs bg-white/[0.06] text-[#5a5a5a] px-1.5 py-0.5 rounded-full">
                      inactive
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-xs text-[#5a5a5a]">
                    {charge._count.expenses} expense
                    {charge._count.expenses === 1 ? "" : "s"}
                  </span>

                  <form action={toggleRecurringCharge}>
                    <input type="hidden" name="id" value={charge.id} />
                    <input
                      type="hidden"
                      name="isActive"
                      value={charge.isActive.toString()}
                    />
                    <button
                      type="submit"
                      className="text-xs text-[#8a8a8a] hover:text-[#57D978] transition-colors"
                    >
                      {charge.isActive ? "Pause" : "Activate"}
                    </button>
                  </form>

                  <DeleteButton
                    action={deleteRecurringCharge}
                    hiddenFields={{ id: charge.id }}
                    label="Delete"
                    confirmMessage={`Delete recurring charge "${charge.name}"? Existing generated expenses are kept.`}
                    className="text-xs text-red-400 hover:text-red-300 transition-colors"
                  />
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="bg-[#252525] border border-white/[0.07] rounded-xl p-5">
        <p className="text-sm font-medium text-[#8a8a8a] mb-3">
          Add Recurring Charge
        </p>
        <AddRecurringChargeForm />
      </div>
    </div>
  );
}
