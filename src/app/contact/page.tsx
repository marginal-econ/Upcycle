import React from "react";
import { MapPin, Clock, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export default function ContactPage() {
  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-14 sm:px-6 lg:px-8">
        <h1 className="page-title">Visit the Thrift Room</h1>
        <div className="mt-8 grid gap-5 sm:grid-cols-3">
          <div className="rounded-xl border border-line bg-surface p-5">
            <MapPin className="mb-3 h-5 w-5 text-accent" />
            <h2 className="text-sm font-semibold text-heading">Location</h2>
            <p className="mt-1 text-sm text-ink-muted">AS 1, IGCSE High School Block, Third Floor</p>
          </div>
          <div className="rounded-xl border border-line bg-surface p-5">
            <Clock className="mb-3 h-5 w-5 text-accent" />
            <h2 className="text-sm font-semibold text-heading">Open Hours</h2>
            <p className="mt-1 text-sm text-ink-muted">Mon–Fri: Snack Break 10:10 AM – 10:30 AM &amp; Lunch 1:10 PM – 1:50 PM</p>
          </div>
          <div className="rounded-xl border border-line bg-surface p-5">
            <ShieldCheck className="mb-3 h-5 w-5 text-accent" />
            <h2 className="text-sm font-semibold text-heading">Disputes & Support</h2>
            <p className="mt-1 text-sm text-ink-muted">Raise tickets directly from your Buyer or Seller dashboard.</p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
