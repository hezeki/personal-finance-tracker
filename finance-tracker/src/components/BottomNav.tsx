"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, CalendarDays, PieChart, Tag, RefreshCw } from "lucide-react";

const navLinks = [
  { href: "/", label: "Home", icon: Home, exact: true },
  { href: "/periods", label: "Periods", icon: CalendarDays, exact: false },
  { href: "/budget-categories", label: "Budgets", icon: PieChart, exact: false },
  { href: "/categories", label: "Categories", icon: Tag, exact: false },
  { href: "/recurring-charges", label: "Recurring", icon: RefreshCw, exact: false },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-[#161616] border-t border-white/[0.06] flex items-center justify-around px-2 pb-safe">
      {navLinks.map(({ href, label, icon: Icon, exact }) => {
        const isActive = exact ? pathname === href : pathname === href || pathname.startsWith(href + "/");
        return (
          <Link
            key={href}
            href={href}
            className={`flex flex-col items-center gap-1 py-3 px-3 min-w-0 flex-1 transition-colors ${
              isActive ? "text-[#57D978]" : "text-[#5a5a5a]"
            }`}
          >
            <Icon size={20} strokeWidth={isActive ? 2 : 1.5} />
            <span className="text-[10px] font-medium truncate">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
