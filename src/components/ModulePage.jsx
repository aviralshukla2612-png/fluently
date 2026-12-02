import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function ModulePage({
  eyebrow,
  title,
  description,
  badge,
  children,
}) {
  return (
    <div className="flex flex-col gap-8 max-w-5xl mx-auto">
      {/* Unboxed Open Editorial Header with Hairline Rule */}
      <section className="flex flex-col gap-3 border-b border-[#173B67]/10 pb-6">
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4F6482] hover:text-[#173B67] transition-colors focus-accessible"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Overview</span>
          </Link>

          {badge && (
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#4A75C5] bg-[#F4F8FE] px-3 py-1 rounded-full">
              {badge}
            </span>
          )}
        </div>

        <div>
          {eyebrow && (
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#4A75C5] mb-1.5">
              {eyebrow}
            </p>
          )}
          <h1 className="font-heading font-bold text-3xl sm:text-4xl text-[#173B67] tracking-tight">
            {title}
          </h1>
          {description && (
            <p className="text-sm sm:text-base text-[#4F6482] mt-2 max-w-2xl leading-relaxed">
              {description}
            </p>
          )}
        </div>
      </section>

      <div className="w-full">{children}</div>
    </div>
  );
}
