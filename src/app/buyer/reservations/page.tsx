"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { BUYER_NAV } from "@/components/layout/nav";
import { useAuth } from "@/components/providers/AuthProvider";
import { createClient } from "@/lib/supabase/client";
import { StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import type { Reservation } from "@/types/database";

export default function BuyerReservationsPage() {
  const { user } = useAuth();
  const [reservations, setReservations] = useState<Reservation[]>([]);

  const load = async () => {
    if (!user) return;
    const supabase = createClient();
    const { data } = await supabase
      .from("upscycle_reservations")
      .select("*, product:upscycle_products(id,title,slug,listing_code)")
      .eq("buyer_id", user.id)
      .order("created_at", { ascending: false });
    setReservations((data || []) as Reservation[]);
  };

  useEffect(() => {
    load();
  }, [user]);

  const handleCancel = async (id: string) => {
    if (!user) return;
    const supabase = createClient();
    const { error } = await supabase.rpc("upscycle_cancel_reservation", {
      p_reservation_id: id,
      p_actor_id: user.id,
      p_new_status: "cancelled",
      p_reason: "Cancelled by buyer",
    });
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Reservation cancelled and item restored to availability.");
    load();
  };

  return (
    <DashboardShell title="Buying" subtitle="Reservations" items={BUYER_NAV}>
      <h1 className="page-title mb-2">My Reservations</h1>
      <p className="mb-6 text-sm text-ink-muted">
        Bring your Reservation ID and your <strong>physical School ID card (INCSAI…)</strong> to the thrift store during breaks (10:10–10:30 AM or 1:10–1:50 PM) before expiry to inspect and pay in person.
      </p>

      {reservations.length === 0 ? (
        <EmptyState
          title="No reservations yet"
          description="Use Reserve and pay in person on any available product page to hold it for 48 hours."
          actionLabel="Browse items"
          actionHref="/marketplace"
        />
      ) : (
        <div className="space-y-4">
          {reservations.map((r) => (
            <div key={r.id} className="rounded-xl border border-line bg-surface p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-xs font-semibold text-accent">{r.reservation_code}</p>
                  <h2 className="mt-1 text-base font-semibold text-heading">
                    {r.product?.title || "Reserved Item"}
                  </h2>
                  <p className="mt-1 text-xs text-ink-muted">
                    Expires: {formatDateTime(r.expires_at)}
                  </p>
                  <p className="mt-2 text-xs text-ink">{r.viewing_instructions}</p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <StatusBadge status={r.status} />
                  <p className="tabular-nums text-lg font-bold text-heading">{formatCurrency(r.total_price)}</p>
                  {r.status === "active" && (
                    <Button variant="outline" size="sm" onClick={() => handleCancel(r.id)}>
                      Cancel Hold
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
