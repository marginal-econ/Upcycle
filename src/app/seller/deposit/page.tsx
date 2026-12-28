import React, { Suspense } from "react";
import { MapPin, Clock, QrCode } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { SELLER_NAV } from "@/components/layout/nav";

function DepositContent() {
  return (
    <div className="space-y-6">
      <h1 className="page-title">Physical Deposit Instructions</h1>
      <div className="grid gap-5 md:grid-cols-3">
        <div className="rounded-xl border border-line bg-surface p-5">
          <MapPin className="mb-3 h-5 w-5 text-accent" />
          <h2 className="text-sm font-semibold text-heading">Where to drop off</h2>
          <p className="mt-1 text-sm text-ink-muted">AS 1, IGCSE High School Block, Third Floor.</p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-5">
          <Clock className="mb-3 h-5 w-5 text-accent" />
          <h2 className="text-sm font-semibold text-heading">Intake hours</h2>
          <p className="mt-1 text-sm text-ink-muted">Monday to Friday, 12:30 PM – 4:30 PM.</p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-5">
          <QrCode className="mb-3 h-5 w-5 text-accent" />
          <h2 className="text-sm font-semibold text-heading">What happens next</h2>
          <p className="mt-1 text-sm text-ink-muted">Operators log intake, tag your item with a QR code, verify condition, and publish it live.</p>
        </div>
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
