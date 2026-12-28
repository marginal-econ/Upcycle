"use client";

import React, { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { ADMIN_NAV } from "@/components/admin/AdminNav";
import { createClient } from "@/lib/supabase/client";
import { formatDateTime } from "@/lib/utils";

interface AuditRow {
  id: string;
  action: string;
  entity_type: string;
  entity_id: string | null;
  created_at: string;
}

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState<AuditRow[]>([]);

  useEffect(() => {
    const supabase = createClient();
    supabase.from("upscycle_audit_logs").select("*").order("created_at", { ascending: false }).limit(100).then(({ data }) => {
      setLogs((data || []) as AuditRow[]);
    });
  }, []);

  return (
    <DashboardShell title="Admin" subtitle="Audit Logs" items={ADMIN_NAV}>
      <h1 className="page-title mb-6">Security & Financial Audit Logs</h1>
      <div className="overflow-x-auto rounded-xl border border-line bg-surface">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-bg text-xs uppercase text-ink-muted">
            <tr>
              <th className="px-4 py-3">Timestamp</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Entity</th>
              <th className="px-4 py-3">ID</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {logs.length === 0 ? (
              <tr><td colSpan={4} className="px-4 py-8 text-center text-ink-muted">No audit events logged yet.</td></tr>
            ) : (
              logs.map((l) => (
                <tr key={l.id}>
                  <td className="px-4 py-3 text-xs text-ink-muted">{formatDateTime(l.created_at)}</td>
                  <td className="px-4 py-3 font-medium text-heading">{l.action}</td>
                  <td className="px-4 py-3 text-xs">{l.entity_type}</td>
                  <td className="px-4 py-3 font-mono text-xs text-ink-muted">{l.entity_id || "—"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}
