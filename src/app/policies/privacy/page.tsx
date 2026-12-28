import React from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Badge } from "@/components/ui/Badge";

export const metadata = {
  title: "Privacy Policy",
  description: "How UPCYCLE collects, protects, and restricts personal and student community data.",
};

const SECTIONS = [
  {
    title: "1. Who We Are",
    body: "UPCYCLE is a private community recommerce marketplace co-founded by Saikrish Karthikeyan (Co-Founder & CEO) and Athithya A (Co-Founder, Manager & CMO). We operate with strict privacy-by-design safeguards suited for school and youth-accessible communities.",
  },
  {
    title: "2. Information We Collect",
    body: "We collect only what is needed to run verified transactions safely: account credentials (email, securely hashed password managed by Supabase Auth), profile details (name, optional grade/department), listing content (photos, descriptions, prices, condition ratings), reservation/order records, settlement ledgers, and optional guardian consent metadata where required for minors.",
  },
  {
    title: "3. No Public Student Directory",
    body: "UPCYCLE never publishes student email addresses, phone numbers, home addresses, or a searchable member directory. Listings show only product information, category, condition, and assessment labels.",
  },
  {
    title: "4. Database Security & Row Level Security",
    body: "All data is hosted on Supabase PostgreSQL with Row Level Security (RLS) enforced on every table. Buyers can read only their own orders, reservations, and notifications. Sellers can read only their own listings, sales, and settlements. Administrative endpoints are protected by role-based access control and server-side verification.",
  },
  {
    title: "5. Payment Information",
    body: "UPCYCLE never stores raw credit/debit card numbers, CVVs, or UPI PINs. Online checkout runs in sandbox mode until approved payment provider onboarding is completed.",
  },
  {
    title: "6. Minors & Guardian Oversight",
    body: "Where a community member is under 18, guardian consent and oversight workflows are supported for marketplace participation and authorised seller settlements.",
  },
  {
    title: "7. Your Data Rights & Deletion",
    body: "Members may update profile information at any time via Profile Settings or request account deletion. Immutable financial transaction snapshots required for audit and reconciliation may be retained in anonymized or restricted form.",
  },
];

export default function PrivacyPolicyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F7F9FC]">
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-14 sm:px-6 lg:px-8">
        <Badge tone="blue" className="mb-3">Legal Documentation</Badge>
        <h1 className="text-3xl font-semibold text-[#102A43] sm:text-4xl">Privacy Policy</h1>
        <p className="mt-2 text-xs text-[#728096]">Last updated: December 27, 2026</p>

        <div className="mt-8 space-y-5">
          {SECTIONS.map((s) => (
            <section key={s.title} className="rounded-xl border border-[#E2E8F0] bg-white p-6">
              <h2 className="text-base font-semibold text-[#102A43]">{s.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#263746]">{s.body}</p>
            </section>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
