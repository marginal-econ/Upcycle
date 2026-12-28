import React from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { buttonClass } from "@/components/ui/Button";

export const metadata = { title: "How it works" };

const SIDES = [
  {
    title: "If you're buying",
    items: [
      ["Look at both ratings", "Every item has the seller's rating. Once we've checked it in person, it has ours too. They're always shown separately."],
      ["Pay online, or see it first", "Buy it straight away, or reserve it for 48 hours and come to the thrift room. If it's not for you, let the reservation run out."],
      ["Pick it up", "Collect from the thrift room. In person you can pay by cash, UPI or card."],
    ],
    href: "/marketplace",
    cta: "Browse items",
  },
  {
    title: "If you're selling",
    items: [
      ["List it", "Add real photos, describe any flaws, suggest a quality rating from 1 to 5 and set your price."],
      ["Bring it in", "We check it against your listing and rate it ourselves. If our rating is different, buyers see both."],
      ["Get paid", "You receive the price you asked for. Our fee is added on top for the buyer."],
    ],
    href: "/seller/listings/new",
    cta: "Sell an item",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-10 pb-16 sm:px-6 lg:px-8">
        <h1 className="page-title">How it works</h1>
        <div className="mt-8 grid gap-12 md:grid-cols-2">
          {SIDES.map((s) => (
            <section key={s.title}>
              <h2 className="border-b-2 border-accent pb-3 text-xl font-bold text-heading">{s.title}</h2>
              <dl>
                {s.items.map(([t, d]) => (
                  <div key={t} className="border-b border-line py-5">
                    <dt className="font-semibold text-heading">{t}</dt>
                    <dd className="mt-1 leading-relaxed text-ink">{d}</dd>
                  </div>
                ))}
              </dl>
              <Link href={s.href} className={buttonClass("primary", "md", "mt-6")}>{s.cta}</Link>
            </section>
          ))}
        </div>
        <section className="mt-12 rounded-xl bg-ice p-6">
          <h2 className="font-bold text-heading">What the fee looks like</h2>
          <p className="mt-2 max-w-2xl leading-relaxed text-ink">
            You ask for ₹500 and the category fee is 10%. The buyer pays ₹550, you get ₹500 and we keep ₹50.
          </p>
        </section>
      </main>
      <Footer />
    </div>
  );
}
