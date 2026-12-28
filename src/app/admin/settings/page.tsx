"use client";

import React, { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { ADMIN_NAV } from "@/components/admin/AdminNav";
import { Badge } from "@/components/ui/Badge";

export default function AdminSettingsPage() {
  const [health, setHealth] = useState<Record<string, unknown> | null>(null);

  useEffect(() => {
    fetch("/api/health").then((r) => r.json()).then(setHealth).catch(() => {});
  }, []);

  return (
    <DashboardShell title="Admin" subtitle="Platform Settings" items={ADMIN_NAV}>
      <h1 className="page-title mb-6">Platform & Integration Settings</h1>
      <div className="max-w-2xl space-y-4">
        <div className="rounded-xl border border-line bg-surface p-6">
          <h2 className="text-base font-semibold text-heading">Existing Supabase Integration</h2>
          <div className="mt-3 space-y-2 text-sm text-ink">
            <p>Project Ref: <code className="rounded bg-ice px-1.5 py-0.5 font-mono text-xs">{String(health?.supabaseProjectRef || "ddxuxndirhdtpeoyudfj")}</code></p>
            <p>Connection: <Badge tone={health?.supabaseConnected ? "green" : "amber"}>{health?.supabaseConnected ? "Connected" : "Checking…"}</Badge></p>
            <p>UPCYCLE Migrations: <Badge tone={health?.migrationsApplied ? "green" : "amber"}>{health?.migrationsApplied ? "Applied" : "Pending SQL execution"}</Badge></p>
            <p>Service Role Key: <Badge tone={health?.hasServiceRoleKey ? "green" : "amber"}>{health?.hasServiceRoleKey ? "Configured server-side" : "Not configured in .env.local"}</Badge></p>
          </div>
          {Boolean(health?.migrationMessage) && (
            <p className="mt-3 rounded-lg bg-bg p-3 text-xs text-ink-muted">{String(health?.migrationMessage)}</p>
          )}
        </div>

        <div className="rounded-xl border border-line bg-surface p-6">
          <h2 className="text-base font-semibold text-heading">Payment Provider Mode</h2>
          <p className="mt-2 text-sm text-ink-muted">
            Sandbox mode is active by default. Live payments remain disabled until provider
            credentials, webhook secret, and approved marketplace settlement onboarding are
            completed.
          </p>
        </div>
      </div>
    </DashboardShell>
  );
}
