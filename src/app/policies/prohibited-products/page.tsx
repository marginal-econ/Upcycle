import React from "react";
import Link from "next/link";
import { ShieldAlert, Ban, AlertTriangle, Scale, CheckCircle2 } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Badge } from "@/components/ui/Badge";

export const metadata = {
  title: "Prohibited Products Policy",
  description:
    "Strict, zero-tolerance restrictions on prohibited, dangerous, illegal, counterfeit, and non-physical items on UPCYCLE.",
};

const CATEGORIES = [
  {
    title: "1. Zero-Tolerance Banned Goods (Automatic Block)",
    tone: "red" as const,
    icon: Ban,
    items: [
      "Alcohol, beer, wine, spirits, or any intoxicating beverages",
      "Tobacco, cigarettes, cigars, vapes, e-cigarettes, nicotine pouches, or smoking paraphernalia",
      "Controlled substances, narcotics, prescription medication, unlabelled supplements, or illegal drugs",
      "Firearms, ammunition, knives, blades, pepper spray, tasers, fireworks, explosives, or weapons of any kind",
      "Stolen, unlawfully obtained, or unowned property",
      "Counterfeit, knock-off, replica, or trademark-infringing goods",
      "Gambling equipment, lottery tickets, betting tokens, or adult/explicit content",
    ],
  },
  {
    title: "2. Hazardous & Safety-Restricted Items",
    tone: "red" as const,
    icon: ShieldAlert,
    items: [
      "Flammable liquids, aerosols, compressed gas canisters, corrosive chemicals, or poisons",
      "Swollen, leaking, punctured, or damaged lithium-ion batteries and uncertified chargers",
      "Broken glass, exposed sharp edges, recalled consumer electronics, or unsafe electrical appliances",
      "Perishable food, opened cosmetics, used medical devices, needles, or biohazardous materials",
    ],
  },
  {
    title: "3. Non-Physical, Financial & Digital Restrictions",
    tone: "amber" as const,
    icon: AlertTriangle,
    items: [
      "Paid online courses, leaked exam papers, pirated PDFs, software keys, or digital-only goods",
      "Financial products, gift cards, cryptocurrencies, bank accounts, loans, or investment schemes",
      "Services, tutoring offers, freelance contracts, or unauthorized event tickets",
      "Live animals, plants subject to biosecurity restrictions, or human remains",
    ],
  },
  {
    title: "4. School & Community Policy Restrictions",
    tone: "amber" as const,
    icon: Scale,
    items: [
      "Any item explicitly banned by school administration or local/national law",
      "Surveillance devices designed for covert recording or invasion of privacy",
      "Items displaying hate speech, harassment, defamatory markings, or unlawful symbolism",
    ],
  },
];

export default function ProhibitedProductsPolicyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <Navbar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-14 sm:px-6 lg:px-8">
        <Badge tone="red" className="mb-3">
          Strict Enforcement Policy
        </Badge>
        <h1 className="page-title">
          Prohibited Products Policy
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink-muted sm:text-base">
          While UPCYCLE welcomes a broad spectrum of everyday physical products, broad listing
          access never means unrestricted approval. Every listing is screened both electronically and
          physically at the thrift room. Violations result in immediate removal and potential
          account suspension.
        </p>

        <div className="mt-8 space-y-5">
          {CATEGORIES.map((group) => {
            const Icon = group.icon;
            return (
              <section key={group.title} className="rounded-xl border border-line bg-surface p-6">
                <div className="mb-4 flex items-center gap-2.5">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                      group.tone === "red"
                        ? "bg-danger-bg text-danger"
                        : "bg-warning-bg text-warning"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="text-lg font-semibold text-heading">{group.title}</h2>
                </div>
                <ul className="space-y-2.5 text-sm leading-relaxed text-ink">
                  {group.items.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span
                        className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${
                          group.tone === "red" ? "bg-red-600" : "bg-amber-600"
                        }`}
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>

        <section className="mt-8 rounded-xl border border-powder bg-ice p-6">
          <h2 className="flex items-center gap-2 text-base font-semibold text-heading">
            <CheckCircle2 className="h-5 w-5 text-accent" />
            Three-Layer Enforcement Mechanism
          </h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-heading">
            <li>
              <strong>Automated Server Moderation:</strong> Every listing title, brand, model, and
              description is scanned against administrator-managed prohibited keywords before it can
              be saved.
            </li>
            <li>
              <strong>Physical Intake Refusal:</strong> Thrift-room operators refuse deposit of any
              prohibited, unsafe, counterfeit, or misrepresented item.
            </li>
            <li>
              <strong>Community Reporting &amp; Escalation:</strong> Members can flag suspicious
              listings; repeated or intentional violations trigger account suspension and school
              administrator review.
            </li>
          </ol>
          <p className="mt-4 text-xs text-ink-muted">
            Questions about whether an item is permitted? Review our{" "}
            <Link href="/policies/community-guidelines" className="text-accent underline">
              Community Guidelines
            </Link>{" "}
            or visit the thrift room before listing.
          </p>
        </section>
      </main>
      <Footer />
    </div>
  );
}
