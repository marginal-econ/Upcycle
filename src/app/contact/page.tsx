import React from "react";
import { MapPin, Clock, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export default function ContactPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F7F9FC]">
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-14 sm:px-6 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#2864A8]">Contact</p>
        <h1 className="mt-1 text-3xl font-semibold text-[#102A43]">Visit the Thrift Room</h1>
        <div className="mt-8 grid gap-5 sm:grid-cols-3">
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
            <MapPin className="mb-3 h-5 w-5 text-[#2864A8]" />
            <h2 className="text-sm font-semibold text-[#102A43]">Location</h2>
            <p className="mt-1 text-sm text-[#728096]">CS Academy — Exact room to be announced soon</p>
          </div>
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
            <Clock className="mb-3 h-5 w-5 text-[#2864A8]" />
            <h2 className="text-sm font-semibold text-[#102A43]">Open Hours</h2>
            <p className="mt-1 text-sm text-[#728096]">Mon–Fri, 12:30 PM – 4:30 PM</p>
          </div>
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
            <ShieldCheck className="mb-3 h-5 w-5 text-[#2864A8]" />
            <h2 className="text-sm font-semibold text-[#102A43]">Disputes & Support</h2>
            <p className="mt-1 text-sm text-[#728096]">Raise tickets directly from your Buyer or Seller dashboard.</p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
