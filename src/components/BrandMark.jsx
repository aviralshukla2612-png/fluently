import { useId } from "react";

export default function BrandMark({ size = 34 }) {
  const uid = useId().replace(/:/g, "");
  const bgId = `fluently-bg-${uid}`;
  const wingId = `fluently-wing-${uid}`;
  const midId = `fluently-mid-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0 drop-shadow-[0_4px_10px_rgba(23,59,103,0.18)]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bgId} x1="2" y1="0" x2="38" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1E4B84" />
          <stop offset="55%" stopColor="#173B67" />
          <stop offset="100%" stopColor="#0E2644" />
        </linearGradient>
        <linearGradient id={wingId} x1="11" y1="10" x2="31" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="72%" stopColor="#EFF6FD" />
          <stop offset="100%" stopColor="#CCE3FA" />
        </linearGradient>
        <linearGradient id={midId} x1="17" y1="19" x2="29" y2="23" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#CFE5FB" />
          <stop offset="100%" stopColor="#69A1EB" />
        </linearGradient>
      </defs>

      <rect width="40" height="40" rx="10.5" fill={`url(#${bgId})`} />

      {/* Connected Fluid Stem + Rising Wave Crest */}
      <path
        d="M11.6 17.6C11.6 12.8 14.5 9.8 19.6 9.8C23.8 9.8 27.1 10.6 30.2 8.9C30.5 8.7 30.8 9.0 30.5 9.4C28.0 13.4 23.6 15.0 18.8 14.7C16.7 14.6 15.8 15.6 15.8 17.6V28.4C15.8 29.6 14.85 30.6 13.7 30.6C12.55 30.6 11.6 29.6 11.6 28.4V17.6Z"
        fill={`url(#${wingId})`}
      />

      {/* Nested Flowing Harmonic Ribbon */}
      <path
        d="M18.6 20.6C21.6 19.0 24.8 20.6 28.1 18.5C28.6 18.2 29.1 18.7 28.7 19.2C26.2 22.8 22.5 23.6 18.7 22.8C17.7 22.6 17.7 21.1 18.6 20.6Z"
        fill={`url(#${midId})`}
      />
    </svg>
  );
}
