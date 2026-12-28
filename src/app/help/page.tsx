import React from "react";
import { ChevronDown } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export default function HelpPage() {
  const faqs = [
    {
      q: "What items can I sell on UPCYCLE?",
      a: "Most things a student would use: textbooks, revision guides, calculators, sports gear, uniforms, bags, gadgets, instruments and games. It has to be a physical item in usable condition. Weapons, alcohol, vapes, fakes and digital courses are not allowed.",
    },
    {
      q: "Why are there two ratings?",
      a: "The seller suggests a rating from 1 to 5 when they list the item. When it reaches the thrift room, someone from our team checks it in person and gives it our own rating. You see both.",
    },
    {
      q: "How does Reserve and pay in person work?",
      a: "Clicking Reserve and pay in person reserves the item exclusively for you for 48 hours. Visit the thrift room with your Reservation Code to examine it, pay by cash or digital POS, and take it home.",
    },
    {
      q: "When do sellers receive payment?",
      a: "Once an item is sold, the seller's net payable is recorded in their earnings ledger. Settlements are authorised and recorded by administrators (with guardian oversight where required).",
    },
  ];
  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-14 sm:px-6 lg:px-8">
        <h1 className="page-title">Help</h1>
        <div className="mt-6 border-t border-line">
          {faqs.map((f) => (
            <details key={f.q} className="group border-b border-line">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold text-heading [&::-webkit-details-marker]:hidden">
                {f.q}
                <ChevronDown className="h-5 w-5 shrink-0 text-accent transition-transform group-open:rotate-180" />
              </summary>
              <p className="max-w-2xl pb-5 leading-relaxed text-ink">{f.a}</p>
            </details>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
