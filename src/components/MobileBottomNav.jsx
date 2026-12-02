"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import ProgressLink from "@/components/auth/ProgressLink";
import {
  House,
  Mic,
  MessageSquare,
  GraduationCap,
  ChartNoAxesColumnIncreasing,
} from "lucide-react";

const MOBILE_NAV_ITEMS = [
  { label: "Home", href: "/", icon: House },
  { label: "Practice", href: "/say-it", icon: Mic },
  { label: "AI Tutor", href: "/conversation", icon: MessageSquare },
  { label: "IELTS", href: "/mock-tests", icon: GraduationCap },
  { label: "Analytics", href: "/progress", icon: ChartNoAxesColumnIncreasing },
];

export default function MobileBottomNav() {
  const pathname = usePathname();

  const isItemActive = (href) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-xl border-t border-[#173B67]/10 px-2 py-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
    >
      <ul className="flex items-center justify-around gap-1 max-w-md mx-auto">
        {MOBILE_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isItemActive(item.href);

          const ItemLink = item.href === "/progress" ? ProgressLink : Link;
          return (
            <li key={item.href} className="flex-1">
              <ItemLink
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-colors text-center touch-manipulation min-h-[46px] ${active
                    ? "text-[#4A75C5] font-semibold"
                    : "text-[#4F6482] hover:text-[#173B67] font-medium"
                  }`}
              >
                <Icon className="w-4 h-4 shrink-0 mb-0.5" aria-hidden="true" />
                <span className="text-[11px] tracking-tight leading-tight truncate w-full">
                  {item.label}
                </span>
              </ItemLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
