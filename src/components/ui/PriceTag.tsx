import React from "react";
import { cn, formatCurrency } from "@/lib/utils";

/** The thrift-room swing tag. Used wherever a buyer sees an item's price. */
export function PriceTag({ amount, className, delay }: { amount: number; className?: string; delay?: number }) {
  return (
    <span
      className={cn("price-tag text-base", className)}
      style={delay ? ({ "--d": `${delay}ms` } as React.CSSProperties) : undefined}
    >
      {formatCurrency(amount)}
    </span>
  );
}
