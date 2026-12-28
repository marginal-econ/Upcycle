import React from "react";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";

const COLUMNS = [
  {
    title: "Shop and sell",
    links: [
      ["/marketplace", "Browse everything"],
      ["/categories", "Categories"],
      ["/seller/listings/new", "Sell an item"],
      ["/how-it-works", "How it works"],
    ],
  },
  {
    title: "UPCYCLE",
    links: [
      ["/about", "About UPCYCLE"],
      ["/impact", "Our impact"],
      ["/help", "Help"],
      ["/contact", "Visit the thrift room"],
    ],
  },
  {
    title: "Policies",
    links: [
      ["/policies/prohibited-products", "Prohibited products"],
      ["/policies/verification-standard", "How we verify"],
      ["/policies/community-guidelines", "Community guidelines"],
      ["/policies/returns-refunds", "Returns and refunds"],
      ["/policies/terms", "Terms"],
      ["/policies/privacy", "Privacy"],
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-auto border-t border-line bg-ice text-ink">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-10 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div className="col-span-2 lg:col-span-1">
            <Logo variant="dark" size={32} />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-muted">
              Buy and sell pre-loved things in our community. Everything passes through our thrift room.
            </p>
          </div>
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h2 className="text-sm font-semibold text-heading">{col.title}</h2>
              <ul className="mt-3 text-sm text-ink-muted">
                {col.links.map(([href, label]) => (
                  <li key={href}>
                    <Link href={href} className="inline-block py-1.5 hover:text-accent hover:underline">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-col justify-between gap-2 border-t border-line pt-6 text-xs text-ink-muted sm:flex-row">
          <p>© {new Date().getFullYear()} UPCYCLE</p>
          <p>Online payments (Razorpay) are under maintenance. In-person sales are open during breaks.</p>
        </div>
      </div>
    </footer>
  );
}
