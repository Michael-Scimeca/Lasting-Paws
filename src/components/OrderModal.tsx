"use client";

import { PawLink } from "./PawTransitionProvider";

export function OpenOrderButton({
  children = "Start one",
  className = "btn btn-primary",
  itemId,
}: {
  children?: React.ReactNode;
  className?: string;
  itemId?: string;
}) {
  const href = itemId ? `/order?item=${encodeURIComponent(itemId)}` : "/order";
  return (
    <PawLink href={href} className={className} style={{ border: 0 }}>
      {children}
    </PawLink>
  );
}

export function OrderModal() {
  return null;
}
