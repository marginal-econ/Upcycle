"use client";

import React, { useState } from "react";
import { Package } from "lucide-react";
import { cn } from "@/lib/utils";

export function ProductGallery({ images, title }: { images: { id: string; url: string }[]; title: string }) {
  const [index, setIndex] = useState(0);
  const current = images[index];

  return (
    <div>
      <div className="overflow-hidden rounded-xl bg-ice">
        {current?.url ? (
          <img key={current.id} src={current.url} alt={title} className="fade-in aspect-[4/3] w-full object-cover" />
        ) : (
          <div className="flex aspect-[4/3] w-full items-center justify-center text-muted-blue">
            <Package className="h-16 w-16 stroke-[1.2]" />
          </div>
        )}
      </div>
      {images.length > 1 && (
        <div className="no-scrollbar mt-3 flex gap-2.5 overflow-x-auto p-1">
          {images.map((img, i) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show photo ${i + 1} of ${images.length}`}
              aria-pressed={i === index}
              className={cn(
                "h-18 w-18 shrink-0 overflow-hidden rounded-lg cursor-pointer",
                i === index ? "ring-2 ring-accent ring-offset-2 ring-offset-bg" : "opacity-70 hover:opacity-100"
              )}
            >
              <img src={img.url} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
