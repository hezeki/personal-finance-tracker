import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { toDateInputValue } from "@/lib/format";
import { PeriodForm } from "@/components/PeriodForm";

type Props = { params: Promise<{ id: string }> };

export default async function EditPeriodPage({ params }: Props) {
  const { id: rawId } = await params;
  const id = parseInt(rawId, 10);
  if (isNaN(id)) notFound();

  const period = await prisma.period.findUnique({ where: { id } });
  if (!period) notFound();

  const serialized = {
    id: period.id,
    name: period.name,
    startDate: toDateInputValue(period.startDate),
    endDate: toDateInputValue(period.endDate),
    granularity: period.granularity,
    netFundsStart: period.netFundsStart.toString(),
  };

  return (
    <div className="max-w-lg">
      <div className="mb-6">
        <Link
          href={`/periods/${id}`}
          className="text-sm text-[#5a5a5a] hover:text-[#e5e5e5] transition-colors"
        >
          ← {period.name}
        </Link>
        <h1 className="text-2xl font-semibold text-[#e5e5e5] mt-2">
          Edit Period
        </h1>
      </div>

      <div className="bg-[#252525] rounded-xl border border-white/[0.07] p-6">
        <PeriodForm period={serialized} />
      </div>
    </div>
  );
}
