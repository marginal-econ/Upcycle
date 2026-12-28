import React from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ProductCard } from "@/components/marketplace/ProductCard";
import { MarketplaceFilters, type FilterValues } from "@/components/marketplace/MarketplaceFilters";
import { EmptyState } from "@/components/ui/EmptyState";
import { getActiveCategories, getMarketplaceProducts } from "@/lib/database/queries";

export const dynamic = "force-dynamic";
export const metadata = { title: "Browse" };

export default async function MarketplacePage({ searchParams }: { searchParams: Promise<FilterValues> }) {
  const sp = await searchParams;
  const max = Number(sp.max);
  const [{ categories }, { products }] = await Promise.all([
    getActiveCategories(),
    getMarketplaceProducts({
      search: sp.q,
      categorySlug: sp.category,
      condition: sp.condition,
      minRating: sp.rating ? Number(sp.rating) : undefined,
      maxPrice: max > 0 ? max : undefined,
      verifiedOnly: sp.verified === "1",
      sort: (sp.sort as "newest" | "oldest" | "price_asc" | "price_desc") || "newest",
      limit: 60,
    }),
  ]);
  const { q, category, condition, rating, verified, sort } = sp;
  const filtered = Boolean(q || category || condition || rating || verified || sp.max);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-6 pb-16 sm:px-6 lg:px-8">
        <h1 className="sr-only">Browse items</h1>
        <MarketplaceFilters
          values={{ q, category, condition, rating, max: sp.max, verified, sort }}
          categories={categories.map((c) => ({ slug: c.slug, name: c.name }))}
          count={products.length}
        >
          {products.length > 0 ? (
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-5 md:grid-cols-3 xl:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : filtered ? (
            <EmptyState
              title="Nothing matches those filters"
              description="Try removing one, or search for something broader."
              actionLabel="Clear all filters"
              actionHref="/marketplace"
            />
          ) : (
            <EmptyState
              title="The shelves are empty right now"
              description="Items appear here once they've been dropped off and checked. Yours could be the first."
              actionLabel="Sell an item"
              actionHref="/seller/listings/new"
            />
          )}
        </MarketplaceFilters>
      </main>
      <Footer />
    </div>
  );
}
