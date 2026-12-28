"use client";

import React, { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { SELLER_NAV } from "@/components/layout/nav";
import { useAuth } from "@/components/providers/AuthProvider";
import { createClient } from "@/lib/supabase/client";
import { StatusBadge } from "@/components/ui/Badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { OrderItem } from "@/types/database";

export default function SellerEarningsPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<OrderItem[]>([]);

  useEffect(() => {
    if (!user) return;
    const supabase = createClient();
    supabase
      .from("upscycle_order_items")
      .select("*")
      .eq("seller_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => setItems((data || []) as OrderItem[]));
  }, [user]);

  const totalGross = items.reduce((s, i) => s + Number(i.buyer_line_total), 0);
  const totalCommission = items.reduce((s, i) => s + Number(i.commission_amount), 0);
  const totalPayable = items.reduce((s, i) => s + Number(i.seller_net_payable), 0);

  return (
    <DashboardShell title="Selling" subtitle="Earnings Ledger" items={SELLER_NAV}>
      <h1 className="page-title mb-6">Earnings Ledger</h1>
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-line bg-surface p-5">
          <p className="text-xs text-ink-muted">Buyer Gross Total</p>
          <p className="mt-1 tabular-nums text-2xl font-bold text-heading">{formatCurrency(totalGross)}</p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-5">
          <p className="text-xs text-ink-muted">Commission Snapshots</p>
          <p className="mt-1 tabular-nums text-2xl font-bold text-accent">{formatCurrency(totalCommission)}</p>
        </div>
        <div className="rounded-xl border border-powder bg-ice p-5">
          <p className="text-xs text-heading">Recorded Seller Net Payable</p>
          <p className="mt-1 tabular-nums text-2xl font-bold text-heading">{formatCurrency(totalPayable)}</p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-line bg-surface">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-bg text-xs uppercase text-ink-muted">
            <tr>
              <th className="px-4 py-3">Item</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Asking</th>
              <th className="px-4 py-3">Fee Snapshot</th>
              <th className="px-4 py-3">Net Payable</th>
              <th className="px-4 py-3">Settlement</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {items.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-ink-muted">
                  No completed sales yet.
                </td>
              </tr>
            ) : (
              items.map((i) => (
                <tr key={i.id}>
                  <td className="px-4 py-3 font-medium text-heading">{i.product_title_snapshot}</td>
                  <td className="px-4 py-3 text-xs text-ink-muted">{formatDate(i.created_at)}</td>
                  <td className="px-4 py-3 tabular-nums">{formatCurrency(i.seller_asking_price)}</td>
                  <td className="px-4 py-3 tabular-nums text-xs text-ink-muted">
                    {formatCurrency(i.commission_amount)} ({i.commission_rate_snapshot}%)
                  </td>
                  <td className="px-4 py-3 tabular-nums font-semibold text-heading">{formatCurrency(i.seller_net_payable)}</td>
                  <td className="px-4 py-3"><StatusBadge status={i.settlement_status} /></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}
