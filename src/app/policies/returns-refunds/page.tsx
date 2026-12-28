import React from "react";
import { RotateCcw, ShieldCheck, AlertTriangle } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Badge } from "@/components/ui/Badge";

export const metadata = {
  title: "Returns & Refunds Policy",
  description: "Clear 48-hour dispute window, eligible refund reasons, and reconciliation rules on UPCYCLE.",
};

export default function ReturnsPolicyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-14 sm:px-6 lg:px-8">
        <Badge tone="blue" className="mb-3">Dispute &amp; Refund Policy</Badge>
        <h1 className="page-title">
          Returns &amp; Refunds Policy
        </h1>
        <p className="mt-2 text-xs text-ink-muted">Last updated: December 27, 2026</p>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-line bg-surface p-5">
            <RotateCcw className="mb-2 h-5 w-5 text-accent" />
            <h2 className="text-sm font-semibold text-heading">48-Hour Window</h2>
            <p className="mt-1 text-xs text-ink-muted">
              Raise a dispute within 48 hours of handover or confirmed online order completion.
            </p>
          </div>
          <div className="rounded-xl border border-line bg-surface p-5">
            <ShieldCheck className="mb-2 h-5 w-5 text-accent" />
            <h2 className="text-sm font-semibold text-heading">Evidence Review</h2>
            <p className="mt-1 text-xs text-ink-muted">
              Admins review intake photos, verification notes, and buyer evidence before ruling.
            </p>
          </div>
          <div className="rounded-xl border border-line bg-surface p-5">
            <AlertTriangle className="mb-2 h-5 w-5 text-accent" />
            <h2 className="text-sm font-semibold text-heading">Audited Refunds</h2>
            <p className="mt-1 text-xs text-ink-muted">
              Approved refunds are recorded permanently in the cash or payment reconciliation log.
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-4 rounded-xl border border-line bg-surface p-6 text-sm leading-relaxed text-ink">
          <p>
            <strong>Eligible Reasons:</strong> Product mismatch, undisclosed functional defects,
            incorrect description, damaged item during thrift-room storage, lost item, or duplicate
            payment / technical error.
          </p>
          <p>
            <strong>In-Person Purchases:</strong> Buyers who reserve an item and inspect it
            physically at the thrift room should confirm condition prior to completing payment.
          </p>
          <p>
            <strong>Refund Method:</strong> Approved refunds return via the original payment method
            or recorded cash refund at the thrift room, and corresponding seller payables are
            adjusted transparently.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
