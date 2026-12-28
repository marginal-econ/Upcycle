"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Heart } from "lucide-react";
import type { PriceBreakdown, Product } from "@/types/database";
import { CONDITION_LABELS } from "@/types/database";
import { formatCurrency } from "@/lib/utils";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCart } from "@/components/providers/CartProvider";
import { Button } from "@/components/ui/Button";

export function ProductPurchasePanel({
  product,
  pricing,
}: {
  product: Product;
  pricing: PriceBreakdown;
}) {
  const router = useRouter();
  const { user } = useAuth();
  const { addToCart, isInCart, toggleWishlist, isWishlisted } = useCart();
  const [busy, setBusy] = useState<"online" | "reserve" | null>(null);

  const primaryImage =
    product.images?.find((i) => i.is_primary)?.public_url ||
    product.images?.[0]?.public_url ||
    "";

  const isAvailable = product.status === "available";
  const isOnlineOnly = pricing.buyer_total > 6000;
  const wishlisted = isWishlisted(product.id);
  const inCart = isInCart(product.id);

  const handleBuyOnline = async () => {
    if (!user) {
      toast.info("Please sign in to buy online.");
      router.push(`/login?next=/product/${product.slug}`);
      return;
    }
    setBusy("online");
    try {
      const idempotencyKey = `chk_${product.id}_${Date.now()}`;
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product_id: product.id, idempotency_key: idempotencyKey }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || data.message || "Unable to complete checkout.");
        return;
      }
      toast.success(`Test payment confirmed. Order ${data.order_number}`);
      router.push(`/buyer/payment-result?status=success&order=${encodeURIComponent(data.order_number || "")}`);
    } catch {
      toast.error("Network error during checkout.");
    } finally {
      setBusy(null);
    }
  };

  const handleReserveInPerson = async () => {
    if (!user) {
      toast.info("Please sign in to request an in-person reservation.");
      router.push(`/login?next=/product/${product.slug}`);
      return;
    }
    setBusy("reserve");
    try {
      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product_id: product.id, hold_hours: 48 }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || data.message || "Unable to reserve this item.");
        return;
      }
      toast.success(`Reserved! Code: ${data.reservation_code}`);
      router.push(`/buyer/reservations`);
    } catch {
      toast.error("Network error while creating reservation.");
    } finally {
      setBusy(null);
    }
  };

  const handleAddToCart = () => {
    addToCart({
      productId: product.id,
      title: product.title,
      slug: product.slug,
      imageUrl: primaryImage,
      askingPrice: pricing.asking_price,
      buyerPrice: pricing.buyer_total,
      commissionRate: pricing.commission_rate,
      conditionLabel: CONDITION_LABELS[product.condition_declared] || product.condition_declared,
    });
    toast.success("Added to cart");
  };

  return (
    <div>
      <p className="text-3xl font-bold text-heading tabular-nums">{formatCurrency(pricing.buyer_total)}</p>
      <p className="mt-1 text-sm text-ink-muted">
        {formatCurrency(pricing.asking_price)} to the seller + {formatCurrency(pricing.commission_amount)} our fee ({pricing.commission_rate}%)
      </p>

      {isAvailable ? (
        <div className="mt-5 space-y-2.5">
          <Button size="lg" className="w-full" isLoading={busy === "online"} disabled={busy !== null} onClick={handleBuyOnline}>
            Buy now (test mode)
          </Button>
          {isOnlineOnly ? (
            <div className="rounded-xl border border-warning/25 bg-warning-bg p-3 text-xs text-warning">
              <strong>Online payment compulsory:</strong> Orders above ₹6,000 cannot be reserved for in-person payment.
            </div>
          ) : (
            <Button variant="secondary" size="lg" className="w-full text-accent" isLoading={busy === "reserve"} disabled={busy !== null} onClick={handleReserveInPerson}>
              Reserve and pay in person
            </Button>
          )}
          <Button variant="outline" size="lg" className="w-full" onClick={handleAddToCart} disabled={inCart}>
            {inCart ? "In your cart" : "Add to cart"}
          </Button>
          <Button variant="outline" size="lg" className="w-full" aria-pressed={wishlisted} onClick={() => toggleWishlist(product.id)}>
            <Heart className={`h-4 w-4 ${wishlisted ? "pop fill-accent" : ""}`} />
            {wishlisted ? "Saved" : "Save for later"}
          </Button>
        </div>
      ) : (
        <p className="mt-5 rounded-xl bg-warning-bg p-4 text-sm text-warning">
          This item is {product.status.replace(/_/g, " ")}, so you can&apos;t buy it right now.
        </p>
      )}

      <dl className="mt-6 grid grid-cols-[6.5rem_1fr] gap-x-4 gap-y-3 text-sm">
        <dt className="text-ink-muted">Collection</dt>
        <dd className="text-ink">AS 1, IGCSE High School Block, Third Floor. Mon–Fri during snack break (10:10–10:30 AM) &amp; lunch (1:10–1:50 PM).</dd>
        <dt className="text-ink-muted">Reserving</dt>
        <dd className="text-ink">We hold it for 48 hours so you can see it before you pay.</dd>
        <dt className="text-ink-muted">Returns</dt>
        <dd className="text-ink">
          See our <Link href="/policies/returns-refunds" className="text-accent underline">returns policy</Link>.
        </dd>
      </dl>
    </div>
  );
}
