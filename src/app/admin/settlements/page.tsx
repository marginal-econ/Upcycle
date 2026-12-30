"use client";

import React, { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { ADMIN_NAV } from "@/components/admin/AdminNav";
import { useAuth } from "@/components/providers/AuthProvider";
import { createClient } from "@/lib/supabase/client";
import { StatusBadge } from "@/components/ui/Badge";
import { formatCurrency, formatDate } from "@/lib/utils";

interface SettlementRow {
  id: string;
  settlement_number: string;
  seller_id: string;
  net_payable: number;
  payout_method: string;
  external_reference: string | null;
  status: string;
  created_at: string;
}

interface ProfileMini {
  id: string;
  full_name: string;
  email: string;
  student_identifier: string | null;
}

export default function AdminSettlementsPage() {
  const { user, isStaff } = useAuth();
  const [rows, setRows] = useState<SettlementRow[]>([]);
  const [profiles, setProfiles] = useState<Record<string, ProfileMini>>({});

  useEffect(() => {
    if (!user || !isStaff) return;
    const supabase = createClient();
    Promise.all([
      supabase
        .from("upscycle_settlements")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("upscycle_profiles")
        .select("id, full_name, email, student_identifier"),
    ]).then(([setRes, profRes]) => {
      setRows((setRes.data || []) as SettlementRow[]);
      const map: Record<string, ProfileMini> = {};
      for (const p of (profRes.data || []) as ProfileMini[]) {
        map[p.id] = p;
      }
      setProfiles(map);
    });
  }, [user, isStaff]);

  return (
    <DashboardShell title="Admin" subtitle="Seller Settlements" items={ADMIN_NAV}>
      <h1 className="page-title mb-2">Seller Settlements</h1>
      <p className="mb-6 text-sm text-ink-muted">
        A recorded seller payable is never marked as paid without a verified provider result or authorised settlement reference.
      </p>
      <div className="overflow-x-auto rounded-xl border border-line bg-surface">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-bg text-xs uppercase text-ink-muted">
            <tr>
              <th className="px-4 py-3">Settlement #</th>
              <th className="px-4 py-3">Seller</th>
              <th className="px-4 py-3">Method</th>
              <th className="px-4 py-3">Reference</th>
              <th className="px-4 py-3">Net Payable</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Created</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.length === 0 ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-ink-muted">No settlements recorded yet.</td></tr>
            ) : (
              rows.map((r) => {
                const s = profiles[r.seller_id];
                return (
                  <tr key={r.id}>
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-heading">{r.settlement_number}</td>
                    <td className="px-4 py-3 text-xs">
                      {s ? (
                        <>
                          <div className="font-medium text-heading">{s.full_name}</div>
                          {s.student_identifier && (
                            <div className="font-mono text-[11px] font-semibold text-accent">{s.student_identifier}</div>
                          )}
                          <div className="text-ink-muted">{s.email}</div>
                        </>
                      ) : (
                        <span className="font-mono text-ink-muted">{r.seller_id.slice(0, 8)}…</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs capitalize">{r.payout_method.replace(/_/g, " ")}</td>
                    <td className="px-4 py-3 font-mono text-xs">{r.external_reference || "—"}</td>
                    <td className="px-4 py-3 tabular-nums font-semibold">{formatCurrency(r.net_payable)}</td>
                    <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                    <td className="px-4 py-3 text-xs text-ink-muted">{formatDate(r.created_at)}</td>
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
