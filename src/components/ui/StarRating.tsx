"use client";

import React from "react";
import { Star } from "lucide-react";
import { QUALITY_RATING_GUIDE } from "@/types/database";
import { cn } from "@/lib/utils";

export function StarRating({ value, className }: { value: number; className?: string }) {
  return (
    <span role="img" aria-label={`${value} out of 5`} className={cn("inline-flex gap-0.5", className)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className={cn("h-4 w-4", n <= value ? "fill-accent text-accent" : "text-muted-blue")} />
      ))}
    </span>
  );
}

/** Radio buttons drawn as stars, so arrow keys and screen readers work. */
export function StarRatingInput({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <div role="radiogroup" aria-label="Rating out of 5" className="flex">
      {[1, 2, 3, 4, 5].map((n) => (
        <label key={n} className="cursor-pointer rounded-lg p-1.5 has-focus-visible:outline-2 has-focus-visible:outline-accent">
          <input type="radio" name="team-rating" value={n} checked={value === n} onChange={() => onChange(n)} className="sr-only" aria-label={`${n}, ${QUALITY_RATING_GUIDE[n].label}`} />
          <Star className={cn("h-9 w-9 transition-transform hover:scale-110", n <= value ? "fill-accent text-accent" : "text-muted-blue")} />
        </label>
      ))}
    </div>
  );
}
