"use client";

import React, { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { BUYER_NAV } from "@/components/layout/nav";
import { useCart } from "@/components/providers/CartProvider";
import { createClient } from "@/lib/supabase/client";
import { ProductCard } from "@/components/marketplace/ProductCard";
import { EmptyState } from "@/components/ui/EmptyState";
import type { Product } from "@/types/database";

export default function WishlistPage() {
  const { wishlistIds } = useCart();
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    if (wishlistIds.length === 0) {
      setProducts([]);
      return;
    }
    const supabase = createClient();
    supabase
      .from("upscycle_products")
      .select("id, school_id, category_id, subcategory_id, listing_code, title, slug, brand, model, description, condition_declared, seller_quality_rating, verifier_quality_rating, verifier_rating_agreement, defects_disclosure, defect_notes, accessories_included, asking_price, display_price, verification_status, status, is_featured, is_unique_find, published_at, view_count, created_at, updated_at, category:upscycle_categories(id,name,slug), images:upscycle_product_images(id,public_url,is_primary)")
      .in("id", wishlistIds)
      .then(({ data }) => setProducts((data || []) as unknown as Product[]));
  }, [wishlistIds]);

  return (
    <DashboardShell title="Buying" subtitle="Wishlist" items={BUYER_NAV}>
      <h1 className="page-title mb-6">Saved items</h1>
      {products.length === 0 ? (
        <EmptyState
          title="No saved items yet"
          description="Tap the heart icon on any product to save it for later."
          actionLabel="Browse items"
          actionHref="/marketplace"
        />
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-5 lg:grid-cols-3">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
