"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, PieChart, Tag, RefreshCw } from "lucide-react";

const navLinks = [
  { href: "/periods", label: "Periods", icon: CalendarDays },
  { href: "/budget-categories", label: "Budgets", icon: PieChart },
  { href: "/categories", label: "Categories", icon: Tag },
  { href: "/recurring-charges", label: "Recurring", icon: RefreshCw },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden md:flex w-58 flex-shrink-0 bg-[#161616] flex-col border-r border-white/[0.06]">
      <div className="px-5 pt-6 pb-5">
        <Link
          href="/"
          className="text-white text-[18px] hover:text-[#57D978] transition-colors"
          style={{ fontFamily: "var(--font-fraunces)" }}
        >
          Finance Tracker
        </Link>
      </div>

      <nav className="flex-1 px-3 space-y-0.5">
        {navLinks.map(({ href, label, icon: Icon }) => {
          const isActive =
            pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all ${
                isActive
                  ? "bg-white/10 text-white"
                  : "text-[#8a8a8a] hover:text-[#e5e5e5] hover:bg-white/5"
              }`}
            >
              <Icon size={15} strokeWidth={isActive ? 2 : 1.75} />
              {label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
