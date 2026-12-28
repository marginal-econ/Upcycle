"use client";

import React, { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { SELLER_NAV } from "@/components/layout/nav";
import { useAuth } from "@/components/providers/AuthProvider";
import { createClient } from "@/lib/supabase/client";
import { StatusBadge } from "@/components/ui/Badge";
import { formatCurrency, formatDate } from "@/lib/utils";

interface SettlementRow {
  id: string;
  settlement_number: string;
  gross_amount: number;
  net_payable: number;
  payout_method: string;
  external_reference: string | null;
  status: string;
  created_at: string;
}

export default function SellerSettlementsPage() {
  const { user } = useAuth();
  const [rows, setRows] = useState<SettlementRow[]>([]);

  useEffect(() => {
    if (!user) return;
    const supabase = createClient();
    supabase
      .from("upscycle_settlements")
      .select("*")
      .eq("seller_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => setRows((data || []) as SettlementRow[]));
  }, [user]);

  return (
    <DashboardShell title="Selling" subtitle="Settlements" items={SELLER_NAV}>
      <h1 className="page-title mb-2">Settlement Records</h1>
      <p className="mb-6 text-sm text-ink-muted">
        A recorded payable is distinct from a completed payout. Payouts are only marked paid with a
        verified reference or authorised administrator confirmation.
      </p>

      <div className="overflow-x-auto rounded-xl border border-line bg-surface">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-bg text-xs uppercase text-ink-muted">
            <tr>
              <th className="px-4 py-3">Settlement #</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Method</th>
              <th className="px-4 py-3">Reference</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-ink-muted">
                  No settlements recorded yet.
                </td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-heading">{r.settlement_number}</td>
                  <td className="px-4 py-3 text-xs text-ink-muted">{formatDate(r.created_at)}</td>
                  <td className="px-4 py-3 text-xs capitalize">{r.payout_method.replace(/_/g, " ")}</td>
                  <td className="px-4 py-3 font-mono text-xs">{r.external_reference || "—"}</td>
                  <td className="px-4 py-3 tabular-nums font-semibold">{formatCurrency(r.net_payable)}</td>
                  <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}
