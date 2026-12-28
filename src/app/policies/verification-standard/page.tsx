import React from "react";
import { ShieldCheck, Star } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Badge } from "@/components/ui/Badge";
import { QUALITY_RATING_GUIDE } from "@/types/database";

export const metadata = {
  title: "Verification & Quality Rating Standard",
  description: "How UPCYCLE separates Seller Assessed self-ratings from independent physical verification.",
};

export default function VerificationStandardPage() {
  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-14 sm:px-6 lg:px-8">
        <Badge tone="blue" className="mb-3">Inspection Framework</Badge>
        <h1 className="page-title">
          Verification &amp; Quality Rating Standard
        </h1>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-line bg-surface p-5">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink-muted">
              <Star className="h-4 w-4 text-accent" />
              Seller Assessed
            </p>
            <p className="mt-2 text-sm text-ink">
              Assigned honestly by the seller during listing creation. Never described or displayed
              as independent verification.
            </p>
          </div>
          <div className="rounded-xl border border-powder bg-ice p-5">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-accent">
              <ShieldCheck className="h-4 w-4 text-heading" />
              Physically Verified by UPCYCLE
            </p>
            <p className="mt-2 text-sm text-heading">
              Recorded independently at the thrift room after inspecting item identity, condition,
              completeness, photo accuracy, and description accuracy.
            </p>
          </div>
        </div>

        <h2 className="mt-10 mb-4 text-xl font-semibold text-heading">Five-Point Quality Scale</h2>
        <div className="space-y-3">
          {[5, 4, 3, 2, 1].map((n) => (
            <div key={n} className="flex items-start justify-between gap-4 rounded-xl border border-line bg-surface p-4">
              <div>
                <p className="text-sm font-semibold text-heading">
                  {n}/5: {QUALITY_RATING_GUIDE[n].label}
                </p>
                <p className="mt-0.5 text-xs text-ink-muted">{QUALITY_RATING_GUIDE[n].description}</p>
              </div>
              <span className="rounded-full bg-ice px-2.5 py-0.5 text-xs font-semibold text-accent">
                {n} ★
              </span>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
