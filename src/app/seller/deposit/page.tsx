import React, { Suspense } from "react";
import { MapPin, Clock, QrCode } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { SELLER_NAV } from "@/app/seller/page";

function DepositContent() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-[#102A43]">Physical Deposit Instructions</h1>
      <div className="grid gap-5 md:grid-cols-3">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <MapPin className="mb-3 h-5 w-5 text-[#2864A8]" />
          <h2 className="text-sm font-semibold text-[#102A43]">Where to drop off</h2>
          <p className="mt-1 text-sm text-[#728096]">CS Academy campus thrift store — exact room announced soon.</p>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <Clock className="mb-3 h-5 w-5 text-[#2864A8]" />
          <h2 className="text-sm font-semibold text-[#102A43]">Intake hours</h2>
          <p className="mt-1 text-sm text-[#728096]">Monday to Friday, 12:30 PM – 4:30 PM.</p>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <QrCode className="mb-3 h-5 w-5 text-[#2864A8]" />
          <h2 className="text-sm font-semibold text-[#102A43]">What happens next</h2>
          <p className="mt-1 text-sm text-[#728096]">Operators log intake, tag your item with a QR code, verify condition, and publish it live.</p>
        </div>
      </div>
    </div>
  );
}

export default function DepositPage() {
  return (
    <DashboardShell title="Seller Studio" subtitle="Deposit Instructions" items={SELLER_NAV}>
      <Suspense fallback={<div />}>
        <DepositContent />
      </Suspense>
    </DashboardShell>
  );
}
