import React from "react";
import Link from "next/link";
import { PackageOpen } from "lucide-react";
import { buttonClass } from "./Button";

export function EmptyState({
  title,
  description,
  actionLabel,
  actionHref,
  icon,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-line bg-surface px-6 py-14 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-ice text-accent">
        {icon || <PackageOpen className="h-6 w-6" />}
      </div>
      <h3 className="text-lg font-semibold text-heading">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-ink-muted">{description}</p>
      {actionLabel && actionHref && (
        <Link href={actionHref} className={buttonClass("primary", "md", "mt-6")}>
            {actionLabel}
          </Link>
      )}
    </div>
  );
}
