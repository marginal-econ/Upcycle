"use client";

import React, { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { ADMIN_NAV } from "@/components/admin/AdminNav";
import { useAuth } from "@/components/providers/AuthProvider";
import { createClient } from "@/lib/supabase/client";
import { StatusBadge } from "@/components/ui/Badge";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import type { Order } from "@/types/database";

interface ProfileMini {
  id: string;
  full_name: string;
  email: string;
  student_identifier: string | null;
}

export default function AdminOrdersPage() {
  const { user, isStaff, loading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [profiles, setProfiles] = useState<Record<string, ProfileMini>>({});

  useEffect(() => {
    if (!user || !isStaff) return;
    const supabase = createClient();
    Promise.all([
      supabase
        .from("upscycle_orders")
        .select("*, items:upscycle_order_items(*)")
        .order("created_at", { ascending: false }),
      supabase
        .from("upscycle_profiles")
        .select("id, full_name, email, student_identifier"),
    ]).then(([ordRes, profRes]) => {
      setOrders((ordRes.data || []) as Order[]);
      const map: Record<string, ProfileMini> = {};
      for (const p of (profRes.data || []) as ProfileMini[]) {
        map[p.id] = p;
      }
      setProfiles(map);
    });
  }, [user, isStaff]);

  const totalGmv = orders.reduce((s, o) => s + Number(o.total_amount || 0), 0);
  const totalCommission = orders.reduce((s, o) => s + Number(o.commission_total || 0), 0);

  return (
    <DashboardShell title="Admin" subtitle="Orders & Transactions" items={ADMIN_NAV}>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="page-title">Orders &amp; Transactions</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Admin-only ledger with buyer, seller, listing, and commission breakdown. Never visible to buyers or the public.
          </p>
        </div>
        <div className="flex gap-4 text-sm">
          <div className="rounded-lg border border-line bg-surface px-4 py-2">
            <span className="text-xs text-ink-muted">Total GMV</span>
            <p className="tabular-nums font-bold text-heading">{formatCurrency(totalGmv)}</p>
          </div>
          <div className="rounded-lg border border-line bg-surface px-4 py-2">
            <span className="text-xs text-ink-muted">Commission</span>
            <p className="tabular-nums font-bold text-accent">{formatCurrency(totalCommission)}</p>
          </div>
        </div>
      </div>

      {!loading && (!user || !isStaff) && (
        <div className="mb-6 rounded-xl border border-warning/25 bg-warning-bg p-4 text-sm text-warning">
          Sign in with an authorised administrator account to view transacted sales, buyers, and sellers.
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border border-line bg-surface">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-bg text-xs uppercase text-ink-muted">
            <tr>
              <th className="px-4 py-3">Order #</th>
              <th className="px-4 py-3">Item(s)</th>
              <th className="px-4 py-3">Buyer</th>
              <th className="px-4 py-3">Seller(s)</th>
              <th className="px-4 py-3">Channel</th>
              <th className="px-4 py-3">Method</th>
              <th className="px-4 py-3">Seller Amount</th>
              <th className="px-4 py-3">Commission</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {orders.length === 0 ? (
              <tr><td colSpan={11} className="px-4 py-8 text-center text-ink-muted">No orders yet.</td></tr>
            ) : (
              orders.map((o) => {
                const buyer = o.buyer_id ? profiles[o.buyer_id] : undefined;
                const sellerIds = Array.from(new Set((o.items || []).map((i) => i.seller_id).filter(Boolean)));
                return (
                  <tr key={o.id}>
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-heading">{o.order_number}</td>
                    <td className="px-4 py-3 text-xs">
                      {(o.items || []).length === 0 ? "—" : (o.items || []).map((i) => (
                        <div key={i.id} className="text-heading">{i.product_title_snapshot}</div>
                      ))}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {buyer ? (
                        <>
                          <div className="font-medium text-heading">{buyer.full_name}</div>
                          {buyer.student_identifier && (
                            <div className="font-mono text-[11px] font-semibold text-accent">{buyer.student_identifier}</div>
                          )}
                          <div className="text-ink-muted">{buyer.email}</div>
                        </>
                      ) : (
                        <span className="text-ink-muted">Walk-in / Guest</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {sellerIds.length === 0 ? "—" : sellerIds.map((sid) => {
                        const s = profiles[sid];
                        return s ? (
                          <div key={sid}>
                            <div className="font-medium text-heading">{s.full_name}</div>
                            {s.student_identifier && (
                              <div className="font-mono text-[11px] font-semibold text-accent">{s.student_identifier}</div>
                            )}
                            <div className="text-ink-muted">{s.email}</div>
                          </div>
                        ) : (
                          <div key={sid} className="font-mono text-ink-muted">{sid.slice(0, 8)}…</div>
                        );
                      })}
                    </td>
                    <td className="px-4 py-3 text-xs capitalize">{o.channel.replace(/_/g, " ")}</td>
                    <td className="px-4 py-3 text-xs capitalize">{o.payment_method.replace(/_/g, " ")}</td>
                    <td className="px-4 py-3 tabular-nums">{formatCurrency(o.subtotal_seller_amount)}</td>
                    <td className="px-4 py-3 tabular-nums text-accent">{formatCurrency(o.commission_total)}</td>
                    <td className="px-4 py-3 tabular-nums font-semibold">{formatCurrency(o.total_amount)}</td>
                    <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
                    <td className="px-4 py-3 text-xs text-ink-muted">{formatDateTime(o.created_at)}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}
