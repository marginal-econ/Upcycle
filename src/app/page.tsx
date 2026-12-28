import React from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CategoryIcon } from "@/components/marketplace/CategoryIcon";
import { Shelf } from "@/components/marketplace/Shelf";
import { buttonClass } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { PriceTag } from "@/components/ui/PriceTag";
import { getMarketplaceProducts } from "@/lib/database/queries";
import { HEADER_CATEGORIES } from "@/lib/categories";
import type { Product } from "@/types/database";

export const dynamic = "force-dynamic";

const PROMOS = [
  { href: "/categories/textbooks", icon: "BookOpen", title: "Done with your textbooks?", text: "Someone in the year below needs them.", cta: "Textbooks and revision guides" },
  { href: "/categories/sports", icon: "Volleyball", title: "Joining a team?", text: "Bats, racquets, boots and pads, already broken in.", cta: "Sports gear" },
];

const imageOf = (p: Product) => p.images?.find((i) => i.is_primary)?.public_url || p.images?.[0]?.public_url;

export default async function HomePage() {
  const [{ products: featured }, { products: recent }, { products: cheapest }] = await Promise.all([
    getMarketplaceProducts({ featuredOnly: true, limit: 10 }),
    getMarketplaceProducts({ sort: "newest", limit: 12 }),
    getMarketplaceProducts({ sort: "price_asc", maxPrice: 1500, limit: 12 }),
  ]);
  const banner = [...featured, ...recent.filter((r) => !featured.some((f) => f.id === r.id))]
    .filter((p) => imageOf(p) && p.status === "available")
    .slice(0, 3);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 pb-14">
        <section className="mx-auto max-w-7xl sm:px-6 sm:pt-5 lg:px-8">
          <div className="grid items-center gap-6 overflow-hidden bg-navy px-5 py-8 text-white sm:rounded-2xl sm:px-10 lg:grid-cols-[1fr_1.35fr] lg:py-10">
            <div className="rise">
              <h1 className="text-3xl leading-tight font-bold sm:text-4xl">Your stuff deserves a second chapter.</h1>
              <p className="mt-3 max-w-sm text-on-navy">
                Textbooks, sports gear, calculators and more from students here. We check each item in person and give it our own rating.
              </p>
              <Link href="/marketplace" className={buttonClass("primary", "md", "mt-6 bg-white text-[#0b2e66] hover:bg-[#dfebfc]")}>
                Shop now
              </Link>
            </div>
            {banner.length === 3 && (
              <ul className="grid grid-cols-3 gap-3 sm:gap-4">
                {banner.map((p, i) => (
                  <li key={p.id} className="shelve" style={{ "--d": `${i * 90}ms` } as React.CSSProperties}>
                    <Link href={`/product/${p.slug}`} className="group block">
                      <span className="relative block aspect-square overflow-hidden rounded-xl bg-ocean sm:aspect-[4/5]">
                        <img src={imageOf(p)} alt="" className="h-full w-full object-cover" />
                        <PriceTag amount={p.display_price ?? p.asking_price} delay={350 + i * 90} className="tag-drop absolute bottom-2 left-2 text-xs sm:bottom-3 sm:left-3 sm:text-base" />
                      </span>
                      <span className="mt-2 line-clamp-1 text-[13px] text-on-navy group-hover:underline sm:text-sm">{p.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
          <h2 className="mb-4 text-xl font-bold text-heading sm:text-2xl">Shop by category</h2>
          <ul className="no-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4 sm:mx-0 sm:grid xl:gap-2 sm:grid-cols-6 sm:gap-y-6 sm:px-0 xl:grid-cols-12">
            {HEADER_CATEGORIES.map((c) => (
              <li key={c.slug} className="shrink-0">
                <Link href={`/categories/${c.slug}`} className="group flex w-20 flex-col items-center gap-2 text-center text-[13px] leading-tight font-medium text-heading sm:w-auto">
                  <span className="flex h-20 w-20 items-center justify-center rounded-full bg-ice text-accent transition-colors group-hover:bg-powder">
                    <CategoryIcon name={c.icon} className="h-7 w-7 stroke-[1.6]" />
                  </span>
                  <span className="group-hover:underline">{c.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {recent.length > 0 ? (
          <>
            <Shelf title="Just in" href="/marketplace" products={recent} />
            <div className="mx-auto grid max-w-7xl gap-4 px-4 pt-10 sm:grid-cols-2 sm:px-6 lg:px-8">
              {PROMOS.map((p) => (
                <Link key={p.href} href={p.href} className="group flex items-center justify-between gap-4 rounded-2xl bg-powder p-6 transition-colors hover:bg-powder-strong sm:p-8">
                  <span>
                    <span className="block text-xl font-bold text-heading">{p.title}</span>
                    <span className="mt-1 block text-ink">{p.text}</span>
                    <span className="mt-3 block text-sm font-semibold text-accent group-hover:underline">{p.cta}</span>
                  </span>
                  <CategoryIcon name={p.icon} className="h-16 w-16 shrink-0 stroke-[1.2] text-accent" />
                </Link>
              ))}
            </div>
            <Shelf title="Under ₹1,500" href="/marketplace?max=1500&sort=price_asc" products={cheapest} />
          </>
        ) : (
          <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
            <EmptyState
              title="Nothing for sale right now"
              description="Items show up here once we've checked them. Yours could be first."
              actionLabel="Sell an item"
              actionHref="/seller/listings/new"
            />
          </div>
        )}

        <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-5 rounded-2xl border border-line p-6 sm:flex-row sm:items-center sm:px-10 sm:py-8">
            <div>
              <h2 className="text-xl font-bold text-heading sm:text-2xl">Got something you don&apos;t use?</h2>
              <p className="mt-1 text-ink">You set the price and get all of it. The buyer pays our fee.</p>
            </div>
            <Link href="/seller/listings/new" className={buttonClass("primary", "lg")}>Sell it here</Link>
          </div>
          <p className="mt-6 text-sm text-ink-muted">
            Drop-off &amp; pickup: AS 1, IGCSE High School Block, Third Floor. Mon–Fri during snack break (10:10–10:30 AM) &amp; lunch (1:10–1:50 PM).{" "}
            <Link href="/contact" className="text-accent underline">Plan a visit</Link>
          </p>
        </section>
      </main>
      <Footer />
    </div>
  );
}
