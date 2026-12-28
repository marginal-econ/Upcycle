"use client";

import React, { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { BUYER_NAV } from "@/components/layout/nav";
import { useAuth } from "@/components/providers/AuthProvider";
import { createClient } from "@/lib/supabase/client";
import { StatusBadge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import type { Order } from "@/types/database";

export default function BuyerPurchasesPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    if (!user) return;
    const supabase = createClient();
    supabase
      .from("upscycle_orders")
      .select("id, order_number, channel, status, total_amount, created_at, items:upscycle_order_items(id, product_title_snapshot, seller_asking_price, commission_amount, commission_rate_snapshot)")
      .eq("buyer_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => setOrders((data || []) as Order[]));
  }, [user]);

  return (
    <DashboardShell title="Buying" subtitle="My Purchases" items={BUYER_NAV}>
      <h1 className="page-title mb-6">My Purchases</h1>
      {orders.length === 0 ? (
        <EmptyState
          title="No purchases yet"
          description="Your completed online and thrift-room purchases will appear here with full receipts."
          actionLabel="Browse items"
          actionHref="/marketplace"
        />
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <div key={o.id} className="rounded-xl border border-line bg-surface p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
                <div>
                  <p className="font-mono text-sm font-semibold text-heading">{o.order_number}</p>
                  <p className="text-xs text-ink-muted">{formatDateTime(o.created_at)} · {o.channel.replace(/_/g, " ")}</p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={o.status} />
                  <span className="tabular-nums text-lg font-bold text-heading">{formatCurrency(o.total_amount)}</span>
                </div>
              </div>
              {o.items?.map((item) => (
                <div key={item.id} className="mt-3 flex justify-between text-sm text-ink">
                  <span>{item.product_title_snapshot}</span>
                  <span className="tabular-nums text-xs text-ink-muted">
                    Item {formatCurrency(item.seller_asking_price)} + Fee {formatCurrency(item.commission_amount)} ({item.commission_rate_snapshot}%)
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
