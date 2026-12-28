"use client";

import React, { useEffect, useState } from "react";
import { buttonClass } from "@/components/ui/Button";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BUYER_NAV } from "@/components/layout/nav";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCart } from "@/components/providers/CartProvider";
import { createClient } from "@/lib/supabase/client";
import { StatusBadge } from "@/components/ui/Badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Order, Reservation } from "@/types/database";


export default function BuyerDashboardPage() {
  const { user, profile, loading } = useAuth();
  const { cart, wishlistIds } = useCart();
  const [orders, setOrders] = useState<Order[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);

  useEffect(() => {
    if (!user) return;
    const supabase = createClient();
    supabase
      .from("upscycle_orders")
      .select("*")
      .eq("buyer_id", user.id)
      .order("created_at", { ascending: false })
      .limit(5)
      .then(({ data }) => setOrders((data || []) as Order[]));

    supabase
      .from("upscycle_reservations")
      .select("*")
      .eq("buyer_id", user.id)
      .order("created_at", { ascending: false })
      .limit(5)
      .then(({ data }) => setReservations((data || []) as Reservation[]));
  }, [user]);

  return (
    <DashboardShell title="Buying" subtitle={profile?.full_name || "Community Member"} items={BUYER_NAV}>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="page-title">
            Welcome{profile?.full_name ? `, ${profile.full_name}` : ""}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Track your online orders, thrift-room reservations, and saved items.
          </p>
        </div>
        <Link
          href="/marketplace"
          className={buttonClass("primary", "md")}
        >
          Browse items <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {!loading && !user ? (
        <div className="rounded-xl border border-line bg-surface p-8 text-center">
          <p className="text-sm text-ink-muted">Please sign in to view your buyer dashboard.</p>
          <Link href="/login?next=/buyer" className={buttonClass("primary", "md", "mt-4")}>
            Sign in
          </Link>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Purchases", value: orders.length },
              { label: "Active Reservations", value: reservations.filter((r) => r.status === "active").length },
              { label: "Saved in Wishlist", value: wishlistIds.length },
              { label: "Items in Cart", value: cart.length },
            ].map((stat) => (
              <div key={stat.label} className="rounded-xl border border-line bg-surface p-5">
                <p className="text-xs font-medium text-ink-muted">{stat.label}</p>
                <p className="mt-2 tabular-nums text-2xl font-bold text-heading">{stat.value}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-line bg-surface p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-semibold text-heading">Recent Purchases</h2>
                <Link href="/buyer/purchases" className="text-xs font-medium text-accent">View all</Link>
              </div>
              {orders.length === 0 ? (
                <p className="text-sm text-ink-muted">No purchases yet.</p>
              ) : (
                <div className="space-y-3">
                  {orders.map((o) => (
                    <div key={o.id} className="flex items-center justify-between rounded-lg border border-line p-3 text-sm">
                      <div>
                        <p className="font-mono font-medium text-heading">{o.order_number}</p>
                        <p className="text-xs text-ink-muted">{formatDate(o.created_at)}</p>
                      </div>
                      <div className="text-right">
                        <p className="tabular-nums font-semibold text-heading">{formatCurrency(o.total_amount)}</p>
                        <StatusBadge status={o.status} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-line bg-surface p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-semibold text-heading">In-Person Reservations</h2>
                <Link href="/buyer/reservations" className="text-xs font-medium text-accent">View all</Link>
              </div>
              {reservations.length === 0 ? (
                <p className="text-sm text-ink-muted">No active reservations.</p>
              ) : (
                <div className="space-y-3">
                  {reservations.map((r) => (
                    <div key={r.id} className="flex items-center justify-between rounded-lg border border-line p-3 text-sm">
                      <div>
                        <p className="font-mono font-medium text-heading">{r.reservation_code}</p>
                        <p className="text-xs text-ink-muted">Expires {formatDate(r.expires_at)}</p>
                      </div>
                      <div className="text-right">
                        <p className="tabular-nums font-semibold text-heading">{formatCurrency(r.total_price)}</p>
                        <StatusBadge status={r.status} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </DashboardShell>
  );
}
