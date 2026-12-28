"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProductCard } from "@/components/marketplace/ProductCard";
import type { Product } from "@/types/database";

/** A row of items that scrolls sideways: swipe on touch, arrows on desktop. */
export function Shelf({ title, href, products }: { title: string; href: string; products: Product[] }) {
  const row = useRef<HTMLDivElement>(null);
  const move = (dir: number) => row.current?.scrollBy({ left: dir * row.current.clientWidth * 0.8, behavior: "smooth" });
  if (products.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
      <div className="mb-4 flex items-center gap-3">
        <h2 className="text-xl font-bold text-heading sm:text-2xl">{title}</h2>
        <Link href={href} className="text-sm font-medium text-accent hover:underline">See all</Link>
        {products.length > 4 && (
          <div className="ml-auto hidden gap-2 md:flex">
            {([[-1, "Back", ChevronLeft], [1, "More", ChevronRight]] as const).map(([dir, label, Icon]) => (
              <button
                key={label}
                type="button"
                onClick={() => move(dir)}
                aria-label={`${label}: ${title}`}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-heading hover:border-accent hover:text-accent cursor-pointer"
              >
                <Icon className="h-5 w-5" />
              </button>
            ))}
          </div>
        )}
      </div>
      <div ref={row} className="no-scrollbar -mx-4 flex snap-x gap-4 overflow-x-auto scroll-px-4 px-4 sm:mx-0 sm:scroll-px-0 sm:px-0">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} className="w-40 shrink-0 snap-start sm:w-52 lg:w-[calc((100%-4rem)/5)]" />
        ))}
      </div>
    </section>
  );
}
