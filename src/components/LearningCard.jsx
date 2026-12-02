import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function LearningCard({
  number,
  title,
  tag,
  description,
  href,
}) {
  return (
    <Link
      href={href}
      className="group py-6 border-b border-[#173B67]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:opacity-80 transition-opacity focus-accessible"
    >
      <div className="flex items-baseline gap-6 sm:gap-10">
        <span className="font-mono-num text-sm font-semibold text-[#4A75C5]">
          {number}
        </span>
        <div>
          <div className="flex items-center gap-3">
            <h3 className="font-heading font-semibold text-2xl sm:text-3xl text-[#173B67] group-hover:text-[#4A75C5] transition-colors">
              {title}
            </h3>
            {tag && (
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#4A75C5]">
                {tag}
              </span>
            )}
          </div>
          <p className="text-sm text-[#4F6482] mt-1 max-w-xl leading-relaxed">
            {description}
          </p>
        </div>
      </div>

      <ArrowRight
        className="w-5 h-5 text-[#173B67] shrink-0 transition-transform group-hover:translate-x-1.5"
        aria-hidden="true"
      />
    </Link>
  );
}
