"use client";

import React, { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { ADMIN_NAV } from "@/components/admin/AdminNav";
import { createClient } from "@/lib/supabase/client";
import { StatusBadge } from "@/components/ui/Badge";

interface InvRow {
  id: string;
  inventory_code: string;
  qr_payload: string;
  status: string;
  product?: { title: string; listing_code: string } | null;
  location?: { code: string; room: string; shelf: string } | null;
}

export default function AdminInventoryPage() {
  const [items, setItems] = useState<InvRow[]>([]);

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from("upscycle_inventory_items")
      .select("*, product:upscycle_products(title,listing_code), location:upscycle_inventory_locations(code,room,shelf)")
      .order("created_at", { ascending: false })
      .then(({ data }) => setItems((data || []) as InvRow[]));
  }, []);

  return (
    <DashboardShell title="Admin" subtitle="Thrift-Room Inventory" items={ADMIN_NAV}>
      <h1 className="page-title mb-2">Thrift-Room Inventory</h1>
      <p className="mb-6 text-sm text-ink-muted">
        Unique QR inventory tags, storage bay assignments, and real-time item statuses.
      </p>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.length === 0 ? (
          <div className="col-span-full rounded-xl border border-dashed border-line bg-surface p-10 text-center text-sm text-ink-muted">
            No inventory items tagged yet. Approve items in the Verification Queue to auto-generate QR inventory codes.
          </div>
        ) : (
          items.map((item) => (
            <div key={item.id} className="flex items-start gap-4 rounded-xl border border-line bg-surface p-4">
              <div className="shrink-0 rounded-lg border border-line bg-surface p-1.5">
                <QRCodeSVG value={item.qr_payload} size={64} fgColor="#102A43" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-mono text-xs font-semibold text-accent">{item.inventory_code}</p>
                <p className="mt-0.5 truncate text-sm font-semibold text-heading">
                  {item.product?.title || "Item"}
                </p>
                <p className="mt-1 text-xs text-ink-muted">
                  Location: {item.location ? `${item.location.room} / ${item.location.shelf}` : "Unassigned"}
                </p>
                <div className="mt-2">
                  <StatusBadge status={item.status} />
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </DashboardShell>
  );
}
