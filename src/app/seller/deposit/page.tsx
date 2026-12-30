"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { MapPin, Clock, QrCode, CheckCircle2 } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { SELLER_NAV } from "@/components/layout/nav";
import { buttonClass } from "@/components/ui/Button";

function DepositContent() {
  const searchParams = useSearchParams();
  const listingCode = searchParams.get("listing");

  return (
    <div className="space-y-6">
      <h1 className="page-title">Physical Deposit Instructions</h1>
      {listingCode && (
        <div className="rounded-xl border border-success/25 bg-success-bg p-5 text-sm text-success">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" />
            <div>
              <p className="font-semibold">
                Listing submitted — Reference code:{" "}
                <span className="font-mono font-bold">{listingCode}</span>
              </p>
              <p className="mt-1">
                Save this code and bring your <strong>physical School ID card (INCSAI…)</strong> when you drop off your item so it can be verified and tagged. Your identity stays private and is never shown to buyers.
              </p>
            </div>
          </div>
        </div>
      )}
      <div className="grid gap-5 md:grid-cols-3">
        <div className="rounded-xl border border-line bg-surface p-5">
          <MapPin className="mb-3 h-5 w-5 text-accent" />
          <h2 className="text-sm font-semibold text-heading">Where to drop off</h2>
          <p className="mt-1 text-sm text-ink-muted">AS 1, IGCSE High School Block, Third Floor.</p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-5">
          <Clock className="mb-3 h-5 w-5 text-accent" />
          <h2 className="text-sm font-semibold text-heading">Intake hours</h2>
          <p className="mt-1 text-sm text-ink-muted">Mon–Fri during snack break (10:10–10:30 AM) &amp; lunch (1:10–1:50 PM).</p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-5">
          <QrCode className="mb-3 h-5 w-5 text-accent" />
          <h2 className="text-sm font-semibold text-heading">What happens next</h2>
          <p className="mt-1 text-sm text-ink-muted">We log intake, tag your item with a QR code, verify condition, and publish it live.</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-3">
        <Link href="/seller/listings" className={buttonClass("primary", "md")}>
          View my listings
        </Link>
        <Link href="/seller/listings/new" className={buttonClass("outline", "md")}>
          List another item
        </Link>
      </div>
    </div>
  );
}

export default function DepositPage() {
  return (
    <DashboardShell title="Selling" subtitle="Deposit Instructions" items={SELLER_NAV}>
      <Suspense fallback={<div />}>
        <DepositContent />
      </Suspense>
    </DashboardShell>
  );
}
