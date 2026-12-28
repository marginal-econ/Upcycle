import React from "react";
import { cn } from "@/lib/utils";
import { STATUS_META } from "@/types/database";

type Tone = "green" | "amber" | "red" | "blue" | "slate" | "navy";

const TONE_CLASSES: Record<Tone, string> = {
  green: "bg-success-bg text-success border-success/25",
  amber: "bg-warning-bg text-warning border-warning/25",
  red: "bg-danger-bg text-danger border-danger/25",
  blue: "bg-ice text-accent border-powder",
  slate: "bg-ice text-ink border-line",
  navy: "bg-navy text-white border-navy",
};

export function Badge({
  children,
  tone = "blue",
  className,
}: {
  children: React.ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium tracking-wide whitespace-nowrap",
        TONE_CLASSES[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const meta = STATUS_META[status] || { label: status.replace(/_/g, " "), tone: "slate" as const };
  return (
    <Badge tone={meta.tone} className={cn("capitalize", className)}>
      {meta.label}
    </Badge>
  );
}
