import React from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export const metadata = {
  title: "Why reuse matters",
  description: "What UPCYCLE is trying to change, and the UN Sustainable Development Goals it supports.",
};

const GOALS = [
  ["12", "Responsible consumption and production", "Target 12.5 is about cutting waste through reuse. That's the whole point of this site: one more owner for something that already exists."],
  ["13", "Climate action", "Buying something used, close by, avoids making and shipping a new one."],
  ["8", "Decent work and economic growth", "Sellers get money for things they'd stopped using. Students get real experience running a shop."],
  ["4", "Quality education", "Books, calculators, instruments and art supplies cost less second-hand."],
  ["11", "Sustainable cities and communities", "Things stay in use locally and out of cupboards and bins."],
  ["17", "Partnerships for the goals", "It takes students, the school and parents working together."],
];

export default function ImpactPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 pt-10 pb-16 sm:px-6 lg:px-8">
        <h1 className="page-title">Why reuse matters</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink">
          The headphones in your drawer still work. Someone nearby is about to buy a new pair. We
          want those two people to find each other.
        </p>

        <h2 className="mt-12 text-xl font-bold text-heading">The UN goals we support</h2>
        <dl className="mt-4 border-t border-line">
          {GOALS.map(([n, title, body]) => (
            <div key={n} className="grid gap-x-6 gap-y-1 border-b border-line py-5 sm:grid-cols-[17rem_1fr]">
              <dt className="font-semibold text-heading">
                <span className="text-accent">Goal {n}</span>
                <br />
                {title}
              </dt>
              <dd className="leading-relaxed text-ink">{body}</dd>
            </div>
          ))}
        </dl>

        <h2 className="mt-12 text-xl font-bold text-heading">About our numbers</h2>
        <p className="mt-3 max-w-2xl leading-relaxed text-ink">
          We don&apos;t publish carbon or landfill savings we can&apos;t back up. Any figure we share
          will come from sales that actually happened here.
        </p>
        <p className="mt-6">
          <Link href="/marketplace" className="font-medium text-accent underline">See what&apos;s for sale</Link>
        </p>
      </main>
      <Footer />
    </div>
  );
}
