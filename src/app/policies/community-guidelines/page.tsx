import React from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Badge } from "@/components/ui/Badge";

export const metadata = {
  title: "Community Guidelines",
  description: "Standards for safe, respectful, and honest participation on UPCYCLE.",
};

export default function CommunityGuidelinesPage() {
  const rules = [
    {
      title: "Bring Your Physical School ID (INCSAI)",
      text: "Every member must register with their exact ID name and valid School ID starting with INCSAI (e.g. INCSAI005609). You must present your physical School ID card at the thrift store for every drop-off, pickup, reservation, and payout.",
    },
    {
      title: "Be Honest in Descriptions & Ratings",
      text: "Photograph actual items clearly under good lighting, disclose scratches or missing parts, and select the 1–5 self-rating that best reflects real condition.",
    },
    {
      title: "Respect the Thrift Room & Reservations",
      text: "Only reserve items you genuinely plan to inspect. Cancel early if you change your mind so other members can purchase the item.",
    },
    {
      title: "Zero Prohibited or Unsafe Goods",
      text: "Never attempt to list or deposit banned, age-restricted, counterfeit, stolen, or hazardous items.",
    },
    {
      title: "Keep Interactions Safe & Accountable",
      text: "All handovers and settlements run through the approved thrift room and recorded platform workflows — no unverified side deals.",
    },
    {
      title: "Report Concerns Promptly",
      text: "If you spot a misleading listing, safety concern, or potential policy violation, notify thrift-room operators immediately.",
    },
  ];
  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-14 sm:px-6 lg:px-8">
        <Badge tone="blue" className="mb-3">Community Standards</Badge>
        <h1 className="page-title">Community Guidelines</h1>
        <p className="mt-3 text-sm text-ink-muted">
          These guidelines help keep UPCYCLE calm, trustworthy, and welcoming for every member.
        </p>
        <div className="mt-8 space-y-4">
          {rules.map((r, i) => (
            <div key={r.title} className="rounded-xl border border-line bg-surface p-5">
              <h2 className="text-base font-semibold text-heading">
                {i + 1}. {r.title}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-ink">{r.text}</p>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
