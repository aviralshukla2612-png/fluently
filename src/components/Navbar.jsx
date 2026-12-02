"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import ProgressLink from "@/components/auth/ProgressLink";

const PRIMARY_NAV = [
  { label: "Overview", href: "/" },
  { label: "My Course", href: "/course", matchPrefixes: ["/course"] },
  { label: "IELTS", href: "/mock-tests", badge: "Soon" },
  {
    label: "Analytics",
    href: "/progress",
    matchPrefixes: ["/progress", "/goals", "/achievements", "/weekly-review"],
  },
];

export default function Navbar({ className = "" }) {
  const pathname = usePathname();

  const isItemActive = (item) => {
    if (item.href === "/") return pathname === "/";
    if (item.matchPrefixes) {
      return item.matchPrefixes.some(
        (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
      );
    }
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  };

  return (
    <nav
      aria-label="Main Navigation"
      className={`flex items-center justify-center gap-8 ${className}`}
    >
      <ul className="flex items-center gap-8">
        {PRIMARY_NAV.map((item) => {
          const active = isItemActive(item);
          const NavComponent = item.href === "/progress" ? ProgressLink : Link;
          return (
            <li key={item.href}>
              <NavComponent
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex items-center gap-1.5 py-1.5 text-sm transition-colors whitespace-nowrap focus-accessible border-b-2 ${
                  active
                    ? "text-[#173B67] font-semibold border-[#4A75C5]"
                    : "text-[#4F6482] font-medium border-transparent hover:text-[#173B67]"
                }`}
              >
                <span>{item.label}</span>
                {item.badge && (
                  <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-[#F4F8FE] text-[#4A75C5] border border-[#B7D5F3]/70 leading-none">
                    {item.badge}
                  </span>
                )}
              </NavComponent>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
