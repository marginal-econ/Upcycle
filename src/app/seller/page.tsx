"use client";

import React, { useEffect, useState } from "react";
import { buttonClass } from "@/components/ui/Button";
import Link from "next/link";
import { PlusCircle, ArrowRight } from "lucide-react";
import { SELLER_NAV } from "@/components/layout/nav";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { useAuth } from "@/components/providers/AuthProvider";
import { createClient } from "@/lib/supabase/client";
import { StatusBadge } from "@/components/ui/Badge";
import { formatCurrency } from "@/lib/utils";
import type { OrderItem, Product } from "@/types/database";


export default function SellerDashboardPage() {
  const { user, profile, loading } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<OrderItem[]>([]);

  useEffect(() => {
    if (!user) return;
    const supabase = createClient();
    supabase
      .from("upscycle_products")
      .select("*")
      .eq("seller_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => setProducts((data || []) as Product[]));

    supabase
      .from("upscycle_order_items")
      .select("*")
      .eq("seller_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => setSales((data || []) as OrderItem[]));
  }, [user]);

  const grossSales = sales.reduce((s, i) => s + Number(i.seller_asking_price), 0);
  const netPayable = sales.reduce((s, i) => s + Number(i.seller_net_payable), 0);

  return (
    <DashboardShell title="Selling" subtitle={profile?.full_name || "Seller"} items={SELLER_NAV}>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="page-title">Seller Dashboard</h1>
          <p className="mt-1 text-sm text-ink-muted">
            List items, follow thrift-room verification, and track earnings & settlements.
          </p>
        </div>
        <Link
          href="/seller/listings/new"
          className={buttonClass("primary", "md")}
        >
          <PlusCircle className="h-4 w-4" /> Create Listing
        </Link>
      </div>

      {!loading && !user ? (
        <div className="rounded-xl border border-line bg-surface p-8 text-center">
          <p className="text-sm text-ink-muted">Please sign in to access your seller dashboard.</p>
          <Link href="/login?next=/seller" className={buttonClass("primary", "md", "mt-4")}>
            Sign in
          </Link>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Total Listings", value: String(products.length) },
              { label: "Available Live", value: String(products.filter((p) => p.status === "available").length) },
              { label: "Gross Sales", value: formatCurrency(grossSales) },
              { label: "Recorded Net Payable", value: formatCurrency(netPayable) },
            ].map((s) => (
              <div key={s.label} className="rounded-xl border border-line bg-surface p-5">
                <p className="text-xs font-medium text-ink-muted">{s.label}</p>
                <p className="mt-2 tabular-nums text-2xl font-bold text-heading">{s.value}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 rounded-xl border border-line bg-surface p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-heading">Recent Listings</h2>
              <Link href="/seller/listings" className="inline-flex items-center gap-1 text-xs font-medium text-accent">
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            {products.length === 0 ? (
              <p className="text-sm text-ink-muted">You haven&apos;t listed any items yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-line text-xs uppercase text-ink-muted">
                      <th className="py-2.5 pr-4">Listing</th>
                      <th className="py-2.5 pr-4">Code</th>
                      <th className="py-2.5 pr-4">Asking</th>
                      <th className="py-2.5 pr-4">Seller Rating</th>
                      <th className="py-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {products.slice(0, 8).map((p) => (
                      <tr key={p.id}>
                        <td className="py-3 pr-4 font-medium text-heading">{p.title}</td>
                        <td className="py-3 pr-4 font-mono text-xs text-ink-muted">{p.listing_code}</td>
                        <td className="py-3 pr-4 tabular-nums font-medium">{formatCurrency(p.asking_price)}</td>
                        <td className="py-3 pr-4">{p.seller_quality_rating}/5</td>
                        <td className="py-3"><StatusBadge status={p.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </DashboardShell>
  );
}
