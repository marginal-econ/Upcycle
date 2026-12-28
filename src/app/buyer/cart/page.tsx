"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Trash2, CreditCard } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { BUYER_NAV } from "@/components/layout/nav";
import { useCart } from "@/components/providers/CartProvider";
import { useAuth } from "@/components/providers/AuthProvider";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatCurrency } from "@/lib/utils";

export default function CartPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { cart, removeFromCart, clearCart } = useCart();
  const [checkingOut, setCheckingOut] = useState(false);

  const total = cart.reduce((sum, i) => sum + i.buyerPrice, 0);

  const handleCheckout = async () => {
    if (!user) {
      toast.info("Please sign in to checkout.");
      router.push("/login?next=/buyer/cart");
      return;
    }
    setCheckingOut(true);
    try {
      let lastOrder = "";
      for (const item of cart) {
        const res = await fetch("/api/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            product_id: item.productId,
            idempotency_key: `cart_${item.productId}_${Date.now()}`,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          toast.error(`${item.title}: ${data.error || data.message || "Checkout failed"}`);
          setCheckingOut(false);
          return;
        }
        lastOrder = data.order_number || lastOrder;
      }
      clearCart();
      toast.success("Test checkout complete.");
      router.push(`/buyer/payment-result?status=success&order=${encodeURIComponent(lastOrder)}`);
    } finally {
      setCheckingOut(false);
    }
  };

  return (
    <DashboardShell title="Buying" subtitle="Shopping Cart" items={BUYER_NAV}>
      <h1 className="page-title mb-6">Shopping Cart</h1>

      {cart.length === 0 ? (
        <EmptyState
          title="Your cart is empty"
          description="Explore verified pre-loved items and add them to your cart."
          actionLabel="Browse items"
          actionHref="/marketplace"
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-8">
            {cart.map((item) => (
              <div key={item.productId} className="flex items-center gap-4 rounded-xl border border-line bg-surface p-4">
                <div className="h-20 w-24 shrink-0 overflow-hidden rounded-lg bg-ice">
                  {item.imageUrl && (
                    <img src={item.imageUrl} alt={item.title} className="h-full w-full object-cover" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <Link href={`/product/${item.slug}`} className="truncate text-sm font-semibold text-heading hover:text-accent">
                    {item.title}
                  </Link>
                  <p className="text-xs text-ink-muted">{item.conditionLabel} · {item.commissionRate}% fee included</p>
                  <p className="mt-1 tabular-nums text-base font-bold text-heading">{formatCurrency(item.buyerPrice)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => removeFromCart(item.productId)}
                  className="rounded-lg p-2 text-ink-muted hover:bg-danger-bg hover:text-danger cursor-pointer"
                  aria-label="Remove item"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="lg:col-span-4">
            <div className="rounded-xl border border-line bg-surface p-6">
              <h2 className="text-base font-semibold text-heading">Order Summary</h2>
              <div className="mt-4 flex justify-between border-t border-line pt-4 text-sm">
                <span className="text-ink-muted">Total (incl. fees)</span>
                <span className="tabular-nums text-lg font-bold text-heading">{formatCurrency(total)}</span>
              </div>
              <div className="mt-5 rounded-xl border border-warning/25 bg-warning-bg p-3 text-xs text-warning">
                <strong>Online payment under maintenance:</strong> Razorpay is temporarily unavailable. Open each item to reserve and pay in person during breaks (items ≤ ₹6,000).
              </div>
              <Button variant="secondary" size="lg" className="mt-3 w-full" disabled>
                <CreditCard className="h-4 w-4" />
                Razorpay under maintenance
              </Button>
              <p className="mt-3 text-center text-[11px] text-ink-muted">
                We check price and availability again before your order is placed.
              </p>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
