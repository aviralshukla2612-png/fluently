"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth/useAuth";

export default function ProgressLink({
  href = "/progress",
  onClick,
  children,
  ...props
}) {
  const { isAuthenticated, openProgressModal } = useAuth();

  const handleClick = (e) => {
    if (onClick) {
      onClick(e);
    }
    if (!isAuthenticated) {
      e.preventDefault();
      openProgressModal();
    }
  };

  return (
    <Link href={href} onClick={handleClick} {...props}>
      {children}
    </Link>
  );
}
