"use client";

import React from "react";
import Link from "next/link";
import { Heart, Package, ShieldCheck } from "lucide-react";
import { CONDITION_LABELS, type Product } from "@/types/database";
import { useCart } from "@/components/providers/CartProvider";
import { cn, formatCurrency } from "@/lib/utils";

export function ProductCard({ product, className }: { product: Product; className?: string }) {
  const { isWishlisted, toggleWishlist } = useCart();
  const saved = isWishlisted(product.id);
  const image = product.images?.find((i) => i.is_primary)?.public_url || product.images?.[0]?.public_url;
  const verified =
    product.verification_status === "approved" || product.verification_status === "approved_with_corrections";
  const reserved = product.status === "reserved";

  return (
    <article className={cn("group relative flex flex-col", className)}>
      <div className="relative aspect-square overflow-hidden rounded-xl bg-ice">
        {image ? (
          <img
            src={image}
            alt=""
            loading="lazy"
            className={cn("h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]", reserved && "opacity-60")}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-blue">
            <Package className="h-10 w-10 stroke-[1.5]" />
          </div>
        )}
      </div>

      <h3 className="mt-2.5 line-clamp-2 text-[15px] leading-snug font-normal tracking-normal text-heading">
        {/* The stretched link makes the whole card clickable */}
        <Link href={`/product/${product.slug}`} className="after:absolute after:inset-0 after:rounded-xl group-hover:underline">
          {product.title}
        </Link>
      </h3>
      <p className="mt-0.5 text-[13px] text-ink-muted">
        {CONDITION_LABELS[product.condition_declared] || product.condition_declared}
        {product.brand ? ` · ${product.brand}` : ""}
      </p>
      <p className="mt-1 text-xl font-bold text-heading tabular-nums">
        {formatCurrency(product.display_price ?? product.asking_price)}
      </p>
      {reserved && <p className="text-[13px] font-semibold text-danger">Reserved</p>}
      <p className="mt-0.5 text-[13px] text-ink-muted">Seller&apos;s rating {product.seller_quality_rating}/5</p>
      {verified && product.verifier_quality_rating && (
        <p className="flex items-center gap-1 text-[13px] font-semibold text-accent">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
          Our rating {product.verifier_quality_rating}/5
        </p>
      )}

      <button
        type="button"
        onClick={() => toggleWishlist(product.id)}
        aria-pressed={saved}
        aria-label={`${saved ? "Remove" : "Save"} ${product.title}`}
        className="absolute top-2 right-2 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-surface text-heading shadow-sm hover:text-accent cursor-pointer"
      >
        <Heart className={cn("h-[18px] w-[18px]", saved && "pop fill-accent text-accent")} />
      </button>
    </article>
  );
}
