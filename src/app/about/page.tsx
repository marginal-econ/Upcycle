import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Globe,
  ShieldCheck,
  Sparkles,
  Users,
  CheckCircle2,
  ExternalLink,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { FadeIn, HeroEntrance, StaggerGrid, StaggerItem } from "@/components/motion/MotionPrimitives";

export const metadata = {
  title: "About UPCYCLE",
  description:
    "Meet Saikrish Karthikeyan (Co-Founder & CEO) and Athithya A (Co-Founder, Manager & CMO), the team building UPCYCLE — a physically verified community recommerce marketplace.",
};

const TEAM = [
  {
    name: "Saikrish Karthikeyan",
    initials: "SK",
    role: "Co-Founder & CEO",
    focus: "Product Vision, Chief Executive Officer & Full-Stack Architecture",
    bio: "Co-Founder & CEO of UPCYCLE. Engineered the platform to replace unreliable anonymous classifieds with a calm, trustworthy, physically verified community marketplace — overseeing product vision, database architecture, commission engine, verification workflow, and physical POS operations.",
    image: "/team/saikrish.jpg",
    linkedin: "https://www.linkedin.com/in/saikrish-karthikeyan-074453400/",
    badge: "Co-Founder & CEO",
  },
  {
    name: "Athithya A",
    initials: "AA",
    role: "Co-Founder, Manager & CMO",
    focus: "Thrift-Room Operations Management, Marketing & Community Expansion",
    bio: "Co-Founder, Manager & Chief Marketing Officer of UPCYCLE. Leads day-to-day operations, seller onboarding, brand growth, and community outreach across CS Academy.",
    image: "/team/athithya.jpg",
    linkedin: null,
    badge: "Co-Founder & CMO",
  },
];

const PILLARS = [
  {
    icon: ShieldCheck,
    title: "Physical Accountability",
    description:
      "Every item is deposited at our thrift room, inspected independently, assigned a QR inventory code, and photographed before buyers ever see it as verified.",
  },
  {
    icon: Sparkles,
    title: "Universal, Not Niche",
    description:
      "UPCYCLE welcomes almost any permitted physical item — electronics, books, fashion, furniture, music gear, sports equipment, art supplies, and collectibles.",
  },
  {
    icon: Globe,
    title: "Circular Purpose",
    description:
      "Extending the usable life of everyday goods reduces unnecessary manufacturing, keeps valuable items out of landfill, and lowers costs for our community.",
  },
  {
    icon: Users,
    title: "Safety & Privacy First",
    description:
      "Strict Row Level Security, no public student directory, guardian consent support for minors, and a zero-tolerance Prohibited Products Policy keep trading safe.",
  },
];

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F7F9FC]">
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-[#E2E8F0] bg-[#102A43] text-white">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,#2864A8_0%,transparent_55%)] opacity-50" />
          <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-22">
            <HeroEntrance delay={0}>
            <Badge tone="blue" className="mb-4 border-white/20 bg-white/10 text-[#DCEAF7]">
              About UPCYCLE
            </Badge>
            <h1 className="max-w-3xl font-[family-name:var(--font-manrope)] text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">
              Good Things Deserve Another Life.
            </h1>
            </HeroEntrance>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#DCEAF7]/90 sm:text-lg">
              UPCYCLE is a private community recommerce marketplace at CS Academy co-founded by{" "}
              <strong className="text-white">Saikrish Karthikeyan</strong> (Co-Founder &amp; CEO)
              and <strong className="text-white">Athithya A</strong> (Co-Founder, Manager &amp;
              CMO). We pair a modern online marketplace with a physically verified thrift store so
              pre-loved goods can move safely, transparently, and sustainably.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/impact">
                <Button variant="secondary" size="lg">
                  Background &amp; UN SDG Impact
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/marketplace">
                <Button variant="outline" size="lg" className="border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white">
                  Explore Marketplace
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Team Section */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#2864A8]">
              Leadership
            </p>
            <h2 className="mt-1 text-2xl font-semibold text-[#102A43] sm:text-3xl">
              Meet the Team Behind UPCYCLE
            </h2>
            <p className="mt-2 text-sm text-[#728096]">
              Built and led by two co-founders committed to trust, sustainability, and student
              entrepreneurship.
            </p>
          </div>

          <StaggerGrid className="grid gap-6 md:grid-cols-2">
            {TEAM.map((person) => (
              <StaggerItem
                key={person.name}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xs transition-all hover:border-[#6E91B8]/70"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F1F6FB]">
                  <img
                    src={person.image}
                    alt={`${person.name} — ${person.role}`}
                    className="h-full w-full object-cover object-top"
                  />
                  <span className="absolute top-4 left-4 rounded-full bg-[#102A43] px-3 py-1 text-[11px] font-semibold text-white">
                    {person.badge}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-xl font-bold text-[#102A43]">{person.name}</h3>
                      <p className="mt-0.5 text-sm font-semibold text-[#2864A8]">{person.role}</p>
                    </div>
                    {person.linkedin && (
                      <a
                        href={person.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${person.name} on LinkedIn`}
                        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#DCEAF7] bg-[#F1F6FB] text-[#2864A8] transition-colors hover:bg-[#102A43] hover:text-white"
                      >
                        <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M19 3A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3H19M18.5 18.5V13.2A3.26 3.26 0 0 0 15.24 9.94C14.39 9.94 13.4 10.46 12.92 11.24V10.13H10.13V18.5H12.92V13.57C12.92 12.8 13.54 12.17 14.31 12.17A1.4 1.4 0 0 1 15.71 13.57V18.5H18.5M6.88 8.56A1.68 1.68 0 0 0 8.56 6.88C8.56 5.95 7.81 5.19 6.88 5.19A1.69 1.69 0 0 0 5.19 6.88C5.19 7.81 5.95 8.56 6.88 8.56M8.27 18.5V10.13H5.5V18.5H8.27Z" />
                        </svg>
                      </a>
                    )}
                  </div>

                  <p className="mt-2 text-xs font-medium text-[#728096]">{person.focus}</p>
                  <p className="mt-4 text-sm leading-relaxed text-[#263746]">{person.bio}</p>

                  {person.linkedin && (
                    <a
                      href={person.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-5 inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-[#2864A8] hover:text-[#102A43]"
                    >
                      Connect on LinkedIn
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </section>

        {/* Pillars */}
        <section className="border-y border-[#E2E8F0] bg-white py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#2864A8]">
                Our Principles
              </p>
              <h2 className="mt-1 text-2xl font-semibold text-[#102A43] sm:text-3xl">
                Built Differently From Day One
              </h2>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.title}
                    className="rounded-xl border border-[#E2E8F0] bg-[#F7F9FC] p-5"
                  >
                    <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-[#DCEAF7] text-[#102A43]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-base font-semibold text-[#102A43]">{pillar.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#728096]">
                      {pillar.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Governance & Documentation Links */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
          <FadeIn>
          <div className="rounded-2xl border border-[#DCEAF7] bg-[#F1F6FB] p-8 sm:p-10">
            <h2 className="text-2xl font-semibold text-[#102A43]">Essential Documentation</h2>
            <p className="mt-2 max-w-2xl text-sm text-[#263746]">
              Read how UPCYCLE protects community members, enforces strict prohibited-item rules,
              verifies products physically, and supports global sustainability goals.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { href: "/impact", label: "Background & UN SDG Impact" },
                { href: "/policies/prohibited-products", label: "Prohibited Products Policy" },
                { href: "/policies/verification-standard", label: "Verification & Rating Standard" },
                { href: "/policies/privacy", label: "Privacy Policy" },
                { href: "/policies/terms", label: "Terms & Conditions" },
                { href: "/policies/returns-refunds", label: "Returns & Refunds Policy" },
                { href: "/policies/community-guidelines", label: "Community Guidelines" },
                { href: "/how-it-works", label: "How It Works" },
                { href: "/contact", label: "Contact Thrift Room" },
              ].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="flex items-center justify-between rounded-xl border border-[#DCEAF7] bg-white px-4 py-3 text-sm font-medium text-[#102A43] transition-colors hover:border-[#2864A8] hover:text-[#2864A8]"
                >
                  <span className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#2864A8]" />
                    {link.label}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              ))}
            </div>
          </div>
          </FadeIn>
        </section>
      </main>

      <Footer />
    </div>
  );
}
