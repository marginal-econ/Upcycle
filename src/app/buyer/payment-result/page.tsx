import React, { Suspense } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { buttonClass } from "@/components/ui/Button";

function PaymentResultContent() {
  return (
    <div className="mx-auto max-w-lg rounded-xl border border-line bg-surface p-8 text-center shadow-xs">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-success-bg text-success">
        <CheckCircle2 className="h-8 w-8" />
      </div>
      <h1 className="page-title">Test payment confirmed</h1>
      <p className="mt-2 text-sm text-ink-muted">
        Your order is saved and the item is yours. This was a test payment, so no real money was charged.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Link href="/buyer/purchases" className={buttonClass("primary", "md")}>View purchases</Link>
        <Link href="/marketplace" className={buttonClass("outline", "md")}>Keep browsing</Link>
      </div>
    </div>
  );
}

export default function PaymentResultPage() {
  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <Suspense fallback={<div />}>
          <PaymentResultContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
