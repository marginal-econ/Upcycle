import React from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Badge } from "@/components/ui/Badge";

export const metadata = {
  title: "Terms & Conditions",
  description: "Terms governing use of the UPCYCLE private recommerce marketplace.",
};

const SECTIONS = [
  {
    title: "1. Acceptance & Platform Ownership",
    body: "By registering or transacting on UPCYCLE, you agree to these Terms & Conditions. UPCYCLE is founded and run by Saikrish Karthikeyan (Founder & CEO).",
  },
  {
    title: "2. Community Eligibility, School ID & Accounts",
    body: "Access is restricted to CS Academy community members (Grade 6 onwards, teachers, and school staff). Registration requires your email, exact full name matching your School ID card, and a valid School/Student ID number starting with INCSAI (e.g. INCSAI005609). Your physical School ID card must be presented and verified in store for every drop-off, pickup, payment, and payout.",
  },
  {
    title: "3. Listing Standards & Ownership Declaration",
    body: "Sellers must legitimately own or possess explicit authority to sell every listed item, upload at least one real photograph, disclose known defects honestly, and comply with our Prohibited Products Policy.",
  },
  {
    title: "4. Physical Verification Disclaimer",
    body: "The label 'Physically Verified by UPCYCLE' confirms only the thrift-room operator checks recorded during intake. It is independent of the seller's self-assessment and does not constitute manufacturer certification or an extended warranty.",
  },
  {
    title: "5. Pricing, Commissions & Immutable Snapshots",
    body: "All prices and platform commissions are calculated server-side. Completed orders preserve an immutable snapshot of the commission rate active at purchase time; future changes never alter historical transactions.",
  },
  {
    title: "6. Reservations & Double-Sale Prevention",
    body: "In-person reservations hold an item exclusively for up to 48 hours. Reservations are not completed sales and automatically expire if unpaid. Database transaction locking prevents double sales and duplicate reservations.",
  },
  {
    title: "7. Payments & Sandbox Status",
    body: "Online checkout operates in sandbox mode by default. Live payment processing remains disabled until approved provider credentials, webhook secrets, and compliant settlement onboarding are active.",
  },
  {
    title: "8. Suspension & Enforcement",
    body: "UPCYCLE reserves the right to remove listings, refuse physical deposits, hold disputed funds, or suspend accounts for policy breaches, fraud, misrepresentation, or unsafe conduct.",
  },
];

export default function TermsPolicyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-14 sm:px-6 lg:px-8">
        <Badge tone="blue" className="mb-3">Legal Documentation</Badge>
        <h1 className="page-title">Terms &amp; Conditions</h1>
        <p className="mt-2 text-xs text-ink-muted">Last updated: December 27, 2026</p>

        <div className="mt-8 space-y-5">
          {SECTIONS.map((s) => (
            <section key={s.title} className="rounded-xl border border-line bg-surface p-6">
              <h2 className="text-base font-semibold text-heading">{s.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink">{s.body}</p>
            </section>
          ))}
        </div>

        <p className="mt-8 text-xs text-ink-muted">
          Also review our{" "}
          <Link href="/policies/prohibited-products" className="text-accent underline">
            Prohibited Products Policy
          </Link>{" "}
          and{" "}
          <Link href="/policies/returns-refunds" className="text-accent underline">
            Returns &amp; Refunds Policy
          </Link>
          .
        </p>
      </main>
      <Footer />
    </div>
  );
}
