export default function BrandMark({ size = 32 }) {
  return (
    <div
      style={{ width: size, height: size }}
      className="rounded-lg bg-[#173B67] flex items-center justify-center shrink-0 shadow-[0_2px_8px_rgba(23,59,103,0.18)]"
      aria-hidden="true"
    >
      <svg
        width={Math.round(size * 0.58)}
        height={Math.round(size * 0.58)}
        viewBox="0 0 24 24"
        fill="none"
      >
        <rect x="2.5" y="9" width="2.8" height="6" rx="1.4" fill="#B7D5F3" />
        <rect x="7.5" y="5" width="2.8" height="14" rx="1.4" fill="#FFFFFF" />
        <rect x="12.5" y="2.5" width="2.8" height="19" rx="1.4" fill="#B7D5F3" />
        <rect x="17.5" y="6.5" width="2.8" height="11" rx="1.4" fill="#FFFFFF" />
      </svg>
    </div>
  );
}
