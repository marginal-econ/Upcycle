"use client";

import React, { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { ADMIN_NAV } from "@/components/admin/AdminNav";
import { createClient } from "@/lib/supabase/client";
import { StatusBadge } from "@/components/ui/Badge";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import type { Order } from "@/types/database";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from("upscycle_orders")
      .select("*, items:upscycle_order_items(*)")
      .order("created_at", { ascending: false })
      .then(({ data }) => setOrders((data || []) as Order[]));
  }, []);

  return (
    <DashboardShell title="Admin" subtitle="Orders" items={ADMIN_NAV}>
      <h1 className="page-title mb-6">Orders & Receipts</h1>
      <div className="overflow-x-auto rounded-xl border border-line bg-surface">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-bg text-xs uppercase text-ink-muted">
            <tr>
              <th className="px-4 py-3">Order #</th>
              <th className="px-4 py-3">Channel</th>
              <th className="px-4 py-3">Method</th>
              <th className="px-4 py-3">Seller Subtotal</th>
              <th className="px-4 py-3">Commission</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {orders.length === 0 ? (
              <tr><td colSpan={8} className="px-4 py-8 text-center text-ink-muted">No orders yet.</td></tr>
            ) : (
              orders.map((o) => (
                <tr key={o.id}>
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-heading">{o.order_number}</td>
                  <td className="px-4 py-3 text-xs capitalize">{o.channel.replace(/_/g, " ")}</td>
                  <td className="px-4 py-3 text-xs capitalize">{o.payment_method.replace(/_/g, " ")}</td>
                  <td className="px-4 py-3 tabular-nums">{formatCurrency(o.subtotal_seller_amount)}</td>
                  <td className="px-4 py-3 tabular-nums text-accent">{formatCurrency(o.commission_total)}</td>
                  <td className="px-4 py-3 tabular-nums font-semibold">{formatCurrency(o.total_amount)}</td>
                  <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
                  <td className="px-4 py-3 text-xs text-ink-muted">{formatDateTime(o.created_at)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}
