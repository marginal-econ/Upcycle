"use client";

import React, { useEffect, useState } from "react";
import { Bell, Check } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { BUYER_NAV } from "@/components/layout/nav";
import { useAuth } from "@/components/providers/AuthProvider";
import { createClient } from "@/lib/supabase/client";
import { formatDateTime } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

interface NotificationRow {
  id: string;
  title: string;
  body: string;
  category: string;
  is_read: boolean;
  created_at: string;
}

export default function NotificationsPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<NotificationRow[]>([]);

  const load = async () => {
    if (!user) return;
    const supabase = createClient();
    const { data } = await supabase
      .from("upscycle_notifications")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    setItems((data || []) as NotificationRow[]);
  };

  useEffect(() => {
    load();
  }, [user]);

  const markRead = async (id: string) => {
    const supabase = createClient();
    await supabase
      .from("upscycle_notifications")
      .update({ is_read: true, read_at: new Date().toISOString() })
      .eq("id", id);
    load();
  };

  return (
    <DashboardShell title="Buying" subtitle="Notifications" items={BUYER_NAV}>
      <h1 className="page-title mb-6">Notifications</h1>
      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line bg-surface p-10 text-center text-sm text-ink-muted">
          <Bell className="mx-auto mb-2 h-6 w-6 text-muted-blue" />
          You&apos;re all caught up!
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((n) => (
            <div
              key={n.id}
              className={`flex items-start justify-between gap-4 rounded-xl border p-4 ${
                n.is_read ? "border-line bg-surface" : "border-powder bg-ice"
              }`}
            >
              <div>
                <p className="text-sm font-semibold text-heading">{n.title}</p>
                <p className="mt-1 text-xs text-ink">{n.body}</p>
                <p className="mt-1.5 text-[11px] text-ink-muted">{formatDateTime(n.created_at)}</p>
              </div>
              {!n.is_read && (
                <Button variant="ghost" size="sm" onClick={() => markRead(n.id)}>
                  <Check className="h-3.5 w-3.5" /> Read
                </Button>
              )}
            </div>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
