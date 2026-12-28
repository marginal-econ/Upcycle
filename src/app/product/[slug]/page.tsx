import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ShieldCheck, AlertTriangle } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Badge } from "@/components/ui/Badge";
import { StarRating } from "@/components/ui/StarRating";
import { ProductGallery } from "@/components/products/ProductGallery";
import { ProductPurchasePanel } from "@/components/products/ProductPurchasePanel";
import { getActiveCommissionRules, getProductBySlug } from "@/lib/database/queries";
import { calculatePriceBreakdown, resolveCommissionRule } from "@/lib/pricing/commission";
import { CONDITION_LABELS, QUALITY_RATING_GUIDE } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [product, rules] = await Promise.all([
    getProductBySlug(slug),
    getActiveCommissionRules(),
  ]);

  if (!product) {
    notFound();
  }

  const rule = resolveCommissionRule(rules, product.category_id);
  const pricing = calculatePriceBreakdown(
    product.asking_price,
    rule.rate,
    rule.minimumFee,
    rule.ruleId
  );

  const images = [...(product.images || [])].sort((a, b) => a.sort_order - b.sort_order);
  const isVerified =
    product.verification_status === "approved" ||
    product.verification_status === "approved_with_corrections";

  const ourCheck = (product.assessments || [])
    .filter((a) => a.assessor_type === "verifier")
    .sort((a, b) => b.created_at.localeCompare(a.created_at))[0];

  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center gap-2 text-xs text-ink-muted">
          <Link href="/marketplace" className="inline-flex items-center gap-1 hover:text-heading">
            <ArrowLeft className="h-3.5 w-3.5" />
            All items
          </Link>
          <span>/</span>
          {product.category && (
            <>
              <Link href={`/categories/${product.category.slug}`} className="hover:text-heading">
                {product.category.name}
              </Link>
              <span>/</span>
            </>
          )}
          <span className="truncate text-heading">{product.title}</span>
        </div>

        <div className="grid gap-x-10 gap-y-6 lg:grid-cols-12 lg:grid-rows-[auto_1fr]">
          {/* Left: Gallery */}
          <div className="min-w-0 lg:col-span-7">
            <ProductGallery images={images.map((i) => ({ id: i.id, url: i.public_url }))} title={product.title} />

          </div>

          {/* Right: Title, Dual Assessments & Purchase Panel */}
          <div className="space-y-5 lg:col-span-5 lg:row-span-2">
            <div>
              <h1 className="text-xl leading-snug font-bold text-heading sm:text-2xl">
                {product.title}
              </h1>
              <p className="mt-2 border-b border-line pb-4 text-sm text-ink">
                Condition: <strong>{CONDITION_LABELS[product.condition_declared]}</strong>
                {product.accessories_included ? `. Comes with: ${product.accessories_included}` : ""}
              </p>
              <p className="flex flex-wrap items-center gap-x-5 gap-y-1 pt-4 text-sm text-ink">
                <span>Seller&apos;s rating <strong>{product.seller_quality_rating}/5</strong></span>
                {isVerified && product.verifier_quality_rating && (
                  <a href="#ratings" className="flex items-center gap-1 text-accent hover:underline">
                    <ShieldCheck className="h-4 w-4" /> Our rating <strong>{product.verifier_quality_rating}/5</strong>
                  </a>
                )}
              </p>
            </div>

            <ProductPurchasePanel product={product} pricing={pricing} />

            {/* The two ratings always stay separate */}
            <section id="ratings" aria-label="Quality ratings" className="scroll-mt-32 rounded-xl border border-line bg-surface">
              <div className="grid divide-y divide-line sm:grid-cols-2 sm:divide-x sm:divide-y-0">
                <div className="p-5">
                  <h2 className="font-sans text-sm font-semibold tracking-normal text-ink">Seller&apos;s suggestion</h2>
                  <p className="mt-2 flex items-center gap-2">
                    <span className="font-display text-2xl font-bold text-heading">{product.seller_quality_rating}/5</span>
                    <StarRating value={product.seller_quality_rating} />
                  </p>
                  <p className="mt-1 text-sm text-ink-muted">
                    {QUALITY_RATING_GUIDE[product.seller_quality_rating]?.label}, {CONDITION_LABELS[product.condition_declared].toLowerCase()} condition
                  </p>
                </div>
                <div className="p-5">
                  <h2 className="flex items-center gap-1.5 font-sans text-sm font-semibold tracking-normal text-ink">
                    <ShieldCheck className="h-4 w-4 text-accent" /> Our rating
                  </h2>
                  {isVerified && product.verifier_quality_rating ? (
                    <>
                      <p className="mt-2 flex items-center gap-2">
                        <span className="font-display text-2xl font-bold text-heading">{product.verifier_quality_rating}/5</span>
                        <StarRating value={product.verifier_quality_rating} />
                      </p>
                      <p className="mt-1 text-sm text-ink-muted">
                        {QUALITY_RATING_GUIDE[product.verifier_quality_rating]?.label}
                        {ourCheck ? `, ${CONDITION_LABELS[ourCheck.condition_label].toLowerCase()} condition` : ""}
                      </p>
                    </>
                  ) : (
                    <p className="mt-2 text-sm text-ink-muted">We haven&apos;t checked this one in person yet.</p>
                  )}
                </div>
              </div>
              {isVerified && ourCheck && (ourCheck.notes || ourCheck.defects?.length > 0) && (
                <div className="border-t border-line p-5 text-sm text-ink">
                  <p className="font-semibold text-heading">What we found</p>
                  {ourCheck.notes && <p className="mt-1">{ourCheck.notes}</p>}
                  {ourCheck.defects?.length > 0 && <p className="mt-1">Flaws: {ourCheck.defects.join(", ")}</p>}
                </div>
              )}
            </section>
          </div>

          <div className="min-w-0 lg:col-span-7">
            {/* Description & Specifications */}
            <div className="rounded-xl border border-line bg-surface p-6 space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-heading">About this item</h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink">
                  {product.description}
                </p>
              </div>

              <dl className="grid gap-x-8 border-t border-line pt-3 sm:grid-cols-2">
                <div className="flex justify-between gap-4 border-b border-line py-2.5 text-sm">
                  <dt className="text-ink-muted">Listing code</dt>
                  <dd className="text-right font-medium text-heading">
                    {product.listing_code}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-line py-2.5 text-sm">
                  <dt className="text-ink-muted">Condition</dt>
                  <dd className="text-right font-medium text-heading">
                    {CONDITION_LABELS[product.condition_declared]}
                  </dd>
                </div>
                {product.brand && (
                  <div className="flex justify-between gap-4 border-b border-line py-2.5 text-sm">
                    <dt className="text-ink-muted">Brand</dt>
                    <dd className="text-right font-medium text-heading">{product.brand}</dd>
                  </div>
                )}
                {product.model && (
                  <div className="flex justify-between gap-4 border-b border-line py-2.5 text-sm">
                    <dt className="text-ink-muted">Model</dt>
                    <dd className="text-right font-medium text-heading">{product.model}</dd>
                  </div>
                )}
                {product.attributes?.map((attr, idx) => (
                  <div key={idx} className="flex justify-between gap-4 border-b border-line py-2.5 text-sm">
                    <dt className="text-ink-muted">
                      {attr.attribute_name}
                    </dt>
                    <dd className="text-right font-medium text-heading">
                      {attr.attribute_value}
                    </dd>
                  </div>
                ))}
              </dl>

              {(product.defects_disclosure?.length > 0 || product.defect_notes) && (
                <div className="rounded-lg border border-warning/25 bg-warning-bg p-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-warning">
                    <AlertTriangle className="h-4 w-4" />
                    Flaws the seller told us about
                  </div>
                  {product.defects_disclosure?.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {product.defects_disclosure.map((d) => (
                        <Badge key={d} tone="amber">
                          {d}
                        </Badge>
                      ))}
                    </div>
                  )}
                  {product.defect_notes && (
                    <p className="mt-2 text-xs text-warning">{product.defect_notes}</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
