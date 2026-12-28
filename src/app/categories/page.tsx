import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CategoryIcon } from "@/components/marketplace/CategoryIcon";
import { getActiveCategories } from "@/lib/database/queries";

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  const { categories } = await getActiveCategories();

  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <h1 className="page-title">
            Categories
          </h1>
          <p className="mt-2 text-base text-ink-muted">Pick a shelf to look through.</p>
        </div>

        {categories.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/categories/${cat.slug}`}
                className="group reveal flex flex-col justify-between rounded-xl border border-line bg-surface p-6 transition-all hover:border-muted-blue hover:shadow-xs"
              >
                <div>
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-ice text-accent">
                    <CategoryIcon name={cat.icon_name} className="h-5 w-5" />
                  </div>
                  <h2 className="text-lg font-semibold text-heading">{cat.name}</h2>
                  <p className="mt-1.5 text-sm text-ink-muted">{cat.description}</p>
                </div>
                <div className="mt-5 flex items-center justify-between text-xs font-medium text-accent">
                  <span>
                    {cat.default_commission_rate != null
                      ? `${cat.default_commission_rate}% fee, paid by the buyer`
                      : "Standard fee"}
                  </span>
                  <span className="inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                    Browse <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-line bg-surface p-10 text-center text-sm text-ink-muted">
            New product categories will appear here shortly. Check back soon or explore our
            marketplace.
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
