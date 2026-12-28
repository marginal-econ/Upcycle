"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { BUYER_NAV } from "@/app/buyer/page";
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
    <DashboardShell title="Buyer Portal" subtitle="Reservations" items={BUYER_NAV}>
      <h1 className="mb-2 text-2xl font-semibold text-[#102A43]">My Reservations</h1>
      <p className="mb-6 text-sm text-[#728096]">
        Bring your Reservation ID to the CS Academy thrift store before expiry to inspect and pay in person (exact room announced soon).
      </p>

      {reservations.length === 0 ? (
        <EmptyState
          title="No reservations yet"
          description="Use Request to Pay in Person on any available product page to hold it for 48 hours."
          actionLabel="Explore Marketplace"
          actionHref="/marketplace"
        />
      ) : (
        <div className="space-y-4">
          {reservations.map((r) => (
            <div key={r.id} className="rounded-xl border border-[#E2E8F0] bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-xs font-semibold text-[#2864A8]">{r.reservation_code}</p>
                  <h2 className="mt-1 text-base font-semibold text-[#102A43]">
                    {r.product?.title || "Reserved Item"}
                  </h2>
                  <p className="mt-1 text-xs text-[#728096]">
                    Expires: {formatDateTime(r.expires_at)}
                  </p>
                  <p className="mt-2 text-xs text-[#263746]">{r.viewing_instructions}</p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <StatusBadge status={r.status} />
                  <p className="tabular-nums text-lg font-bold text-[#102A43]">{formatCurrency(r.total_price)}</p>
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
