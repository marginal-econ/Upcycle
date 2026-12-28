"use client";

import React, { useRef, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { CONDITION_LABELS } from "@/types/database";
import { cn } from "@/lib/utils";

export type FilterValues = {
  q?: string;
  category?: string;
  condition?: string;
  rating?: string;
  max?: string;
  verified?: string;
  sort?: string;
};

/** One form for search, sort and filters. Changes apply straight away. */
export function MarketplaceFilters({
  values,
  categories,
  count,
  children,
}: {
  values: FilterValues;
  categories: { slug: string; name: string }[];
  count: number;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const form = useRef<HTMLFormElement>(null);
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  const go = (next: FilterValues) => {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(next)) if (v && !(k === "sort" && v === "newest")) params.set(k, v);
    const qs = params.toString();
    startTransition(() => router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  };
  const apply = () => {
    if (form.current) go({ category: values.category, ...Object.fromEntries(new FormData(form.current)) } as FilterValues);
  };

  const chips: [keyof FilterValues, string][] = [];
  if (values.q) chips.push(["q", `“${values.q}”`]);
  if (values.category) chips.push(["category", categories.find((c) => c.slug === values.category)?.name || values.category]);
  if (values.condition)
    chips.push(["condition", CONDITION_LABELS[values.condition as keyof typeof CONDITION_LABELS] || values.condition]);
  if (values.rating) chips.push(["rating", `Rated ${values.rating}+`]);
  if (values.max) chips.push(["max", `Up to ₹${values.max}`]);
  if (values.verified) chips.push(["verified", "Rated by us"]);

  const filterCount = chips.filter(([k]) => k !== "q").length;

  return (
    <form
      ref={form}
      // Remount when the URL changes so the fields always match what's applied
      key={JSON.stringify(values)}
      onSubmit={(e) => {
        e.preventDefault();
        apply();
      }}
    >
      {/* The header search starts a new search; this keeps the current one while filtering */}
      <input type="hidden" name="q" defaultValue={values.q} />
      <div className="grid gap-x-8 gap-y-4 lg:grid-cols-[13.5rem_minmax(0,1fr)]">
        <div className={cn("text-sm lg:block", open ? "rounded-xl border border-line p-4 lg:border-0 lg:p-0" : "hidden")}>
          <h2 className="mb-1 text-sm font-bold text-heading">Category</h2>
          <ul className="border-b border-line pb-4">
            {[{ slug: "", name: "All" }, ...categories].map((c) => {
              const active = (values.category || "") === c.slug;
              return (
                <li key={c.slug}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => go({ ...values, category: c.slug })}
                    className={cn("w-full py-1.5 text-left hover:text-accent hover:underline cursor-pointer max-lg:py-2.5", active ? "font-bold text-heading" : "text-ink")}
                  >
                    {c.name}
                  </button>
                </li>
              );
            })}
          </ul>
          <FilterGroup title="Condition" name="condition" value={values.condition} onChange={apply}
            options={[["", "Any"], ...Object.entries(CONDITION_LABELS)]} />
          <FilterGroup title="Seller's rating" name="rating" value={values.rating} onChange={apply}
            options={[["", "Any"], ["5", "5 out of 5"], ["4", "4 and up"], ["3", "3 and up"]]} />
          <div className="border-b border-line py-4">
            <label htmlFor="f-max" className="mb-2 block font-bold text-heading">Price up to</label>
            <span className="flex items-center gap-2">
              ₹
              <input
                id="f-max" name="max" type="number" min={1} inputMode="numeric" defaultValue={values.max}
                onBlur={(e) => e.target.value !== (values.max || "") && apply()}
                className="field" style={{ height: "2.25rem" }}
              />
            </span>
          </div>
          <label className="flex min-h-11 cursor-pointer items-center gap-2.5 py-4 text-ink">
            <input type="checkbox" name="verified" value="1" defaultChecked={values.verified === "1"} onChange={apply} className="h-[18px] w-[18px] accent-accent" />
            Rated by us
          </label>
        </div>

        <div className={cn("transition-opacity", pending && "opacity-50")} aria-busy={pending}>
          <div className="mb-5 flex min-h-11 flex-wrap items-center gap-2 border-b border-line pb-3">
            <p className="mr-2 text-heading" role="status">
              <strong>{count}</strong> {count === 1 ? "result" : "results"}
              {values.q && <> for <strong>{values.q}</strong></>}
            </p>
            {chips.map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => go({ ...values, [key]: "" })}
                aria-label={`Remove filter ${label}`}
                className="menu-in inline-flex h-9 items-center gap-1.5 rounded-full bg-powder px-3.5 text-sm font-medium text-heading hover:bg-powder-strong cursor-pointer"
              >
                {label}
                <X className="h-3.5 w-3.5" />
              </button>
            ))}
            {chips.length > 1 && (
              <button type="button" onClick={() => go({})} className="h-9 px-2 text-sm font-semibold text-accent hover:underline cursor-pointer">
                Clear all
              </button>
            )}
            <div className="ml-auto flex gap-2 max-sm:w-full">
              <Button type="button" variant="outline" size="sm" className="h-10 lg:hidden" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
                <SlidersHorizontal className="h-4 w-4" />
                Filter{filterCount ? ` (${filterCount})` : ""}
              </Button>
              <label className="flex items-center gap-2 text-sm text-ink-muted max-sm:flex-1">
                <span className="max-sm:sr-only">Sort</span>
                <select name="sort" defaultValue={values.sort || "newest"} onChange={apply} className="h-10 rounded-full border border-line bg-surface px-4 text-sm font-medium text-heading max-sm:w-full">
                  <option value="newest">Newest first</option>
                  <option value="oldest">Oldest first</option>
                  <option value="price_asc">Price: lowest first</option>
                  <option value="price_desc">Price: highest first</option>
                </select>
              </label>
            </div>
          </div>
          {children}
        </div>
      </div>
    </form>
  );
}

function FilterGroup({ title, name, value, options, onChange }: { title: string; name: string; value?: string; options: string[][]; onChange: () => void }) {
  return (
    <fieldset className="border-b border-line py-4">
      <legend className="float-left mb-1 w-full font-bold text-heading">{title}</legend>
      <div className="clear-both">
      {options.map(([v, label]) => (
        <label key={v} className="flex cursor-pointer items-center gap-2.5 py-1.5 text-ink max-lg:py-2.5">
          <input type="radio" name={name} value={v} defaultChecked={(value || "") === v} onChange={onChange} className="h-[18px] w-[18px] accent-accent" />
          {label}
        </label>
      ))}
      </div>
    </fieldset>
  );
}
