import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ProductCard } from "@/components/marketplace/ProductCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { getActiveCategories, getMarketplaceProducts } from "@/lib/database/queries";

export const dynamic = "force-dynamic";

export default async function CategoryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [{ categories }, { products }] = await Promise.all([
    getActiveCategories(),
    getMarketplaceProducts({ categorySlug: slug, limit: 60 }),
  ]);

  const category = categories.find((c) => c.slug === slug);
  const title = category?.name || slug.replace(/-/g, " ").replace(/\b\w/g, (m) => m.toUpperCase());

  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <Link
          href="/categories"
          className="mb-4 inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-heading"
        >
          <ArrowLeft className="h-4 w-4" />
          All Categories
        </Link>
        <div className="mb-8 border-b border-line pb-6">
          <h1 className="page-title">{title}</h1>
          <p className="mt-1.5 max-w-2xl text-sm text-ink-muted">
            {category?.description || "Browse physically verified items in this category."}
          </p>
        </div>

        {products.length > 0 ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <EmptyState
            title={`No items in ${title} yet`}
            description="Have something in this category? List it in minutes and drop it off at the thrift room."
            actionLabel="List an item"
            actionHref="/seller/listings/new"
          />
        )}
      </main>
      <Footer />
    </div>
  );
}
