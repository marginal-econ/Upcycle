"use client";

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { UploadCloud, X, CheckCircle2, ArrowLeft, ArrowRight, Star, ShieldCheck } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { SELLER_NAV } from "@/components/layout/nav";
import { useAuth } from "@/components/providers/AuthProvider";
import { createClient } from "@/lib/supabase/client";
import { Button, buttonClass } from "@/components/ui/Button";
import {
  CONDITION_LABELS,
  DEFECT_OPTIONS,
  QUALITY_RATING_GUIDE,
  type Category,
  type CommissionRule,
  type ConditionDeclared,
} from "@/types/database";
import { calculatePriceBreakdown, resolveCommissionRule } from "@/lib/pricing/commission";
import { formatCurrency } from "@/lib/utils";

const STEPS = ["The item", "Photos", "Condition", "Price", "Review"];

interface UploadedImage {
  storage_path: string;
  public_url: string;
  alt_text: string;
  is_primary: boolean;
  file_size_bytes: number;
  mime_type: string;
}

export default function NewListingPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [step, setStep] = useState(0);
  const [categories, setCategories] = useState<Category[]>([]);
  const [rules, setRules] = useState<CommissionRule[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [description, setDescription] = useState("");
  const [attrValues, setAttrValues] = useState<Record<string, string>>({});
  const [condition, setCondition] = useState<ConditionDeclared>("good");
  const [sellerRating, setSellerRating] = useState<number>(4);
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [defects, setDefects] = useState<string[]>([]);
  const [defectNotes, setDefectNotes] = useState("");
  const [accessories, setAccessories] = useState("");
  const [askingPrice, setAskingPrice] = useState<string>("");
  const [ownershipDeclared, setOwnershipDeclared] = useState(false);
  const [depositConfirmed, setDepositConfirmed] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from("upscycle_categories")
      .select("*, attributes:upscycle_category_attributes(*)")
      .eq("is_active", true)
      .order("sort_order", { ascending: true })
      .then(({ data }) => {
        const list = (data || []) as Category[];
        setCategories(list);
        if (list[0] && !categoryId) setCategoryId(list[0].id);
      });

    supabase
      .from("upscycle_commission_rules")
      .select("*")
      .eq("is_active", true)
      .then(({ data }) => setRules((data || []) as CommissionRule[]));
  }, []);

  const activeCategory = categories.find((c) => c.id === categoryId);
  const pricing = useMemo(() => {
    const rule = resolveCommissionRule(rules, categoryId || null);
    return calculatePriceBreakdown(Number(askingPrice) || 0, rule.rate, rule.minimumFee, rule.ruleId);
  }, [rules, categoryId, askingPrice]);

  const goTo = (idx: number) => {
    setStep(idx);
    window.scrollTo({ top: 0 });
  };

  /** What still needs filling in on the current step, in plain words. */
  const problemWithStep = (): string | null => {
    if (step === 0) {
      if (title.trim().length < 3) return "Give your item a title (at least 3 characters).";
      if (!categoryId) return "Choose a category.";
      if (description.trim().length < 10) return "Write a short description (at least 10 characters).";
      const missing = (activeCategory?.attributes || []).find((a) => a.is_required && !attrValues[a.id]?.trim());
      if (missing) return `Fill in “${missing.name}”.`;
    }
    if (step === 1) {
      if (uploading) return "Wait for your photos to finish uploading.";
      if (images.length === 0) return "Add at least one photo of the item.";
    }
    if (step === 3 && !(Number(askingPrice) > 0)) return "Enter a price above ₹0.";
    return null;
  };

  const handleNext = () => {
    const problem = problemWithStep();
    if (problem) {
      toast.error(problem);
      return;
    }
    goTo(step + 1);
  };

  const handleImageUpload = async (files: FileList | null) => {
    if (!files || !user) {
      if (!user) toast.error("Please sign in to upload product photos.");
      return;
    }
    setUploading(true);
    try {
      const supabase = createClient();
      const uploaded: UploadedImage[] = [];
      for (const file of Array.from(files)) {
        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
          toast.error(`${file.name}: Only JPEG, PNG, or WebP allowed.`);
          continue;
        }
        if (file.size > 5 * 1024 * 1024) {
          toast.error(`${file.name}: Maximum file size is 5 MB.`);
          continue;
        }
        const ext = file.name.split(".").pop() || "jpg";
        const path = `${user.id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const { error } = await supabase.storage.from("upscycle-media").upload(path, file, {
          cacheControl: "3600",
          upsert: false,
        });
        if (error) {
          toast.error(`Upload failed: ${error.message}`);
          continue;
        }
        const { data } = supabase.storage.from("upscycle-media").getPublicUrl(path);
        uploaded.push({
          storage_path: path,
          public_url: data.publicUrl,
          alt_text: title || file.name,
          is_primary: images.length === 0 && uploaded.length === 0,
          file_size_bytes: file.size,
          mime_type: file.type,
        });
      }
      setImages((prev) => [...prev, ...uploaded]);
      if (uploaded.length > 0) toast.success(`Uploaded ${uploaded.length} photo(s)`);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async () => {
    if (!user) {
      toast.error("Please sign in first.");
      router.push("/login?next=/seller/listings/new");
      return;
    }
    if (images.length === 0) {
      toast.error("At least one actual photograph is required.");
      setStep(1);
      return;
    }
    if (!ownershipDeclared || !depositConfirmed) {
      toast.error("Please confirm ownership and physical deposit declarations.");
      setStep(4);
      return;
    }

    setSubmitting(true);
    try {
      const attributes = (activeCategory?.attributes || [])
        .filter((a) => attrValues[a.id])
        .map((a) => ({
          attribute_id: a.id,
          attribute_name: a.name,
          attribute_value: attrValues[a.id],
        }));

      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          category_id: categoryId,
          brand,
          model,
          description,
          condition_declared: condition,
          seller_quality_rating: sellerRating,
          defects_disclosure: defects,
          defect_notes: defectNotes,
          accessories_included: accessories,
          asking_price: Number(askingPrice),
          ownership_declared: true,
          deposit_confirmed: true,
          images,
          attributes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not create listing.");
        return;
      }
      toast.success(`Listing submitted! Code: ${data.product?.listing_code}`);
      router.push(`/seller/deposit?listing=${encodeURIComponent(data.product?.listing_code || "")}`);
    } catch {
      toast.error("Network error while submitting listing.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardShell title="Selling" subtitle="Universal Listing Wizard" items={SELLER_NAV}>
      <h1 className="page-title mb-5">Sell an item</h1>
      {!authLoading && !user ? (
        <div className="rounded-xl border border-line bg-surface p-8 text-center">
          <h2 className="text-lg font-semibold text-heading">Sign in to list an item</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
            Create an account or sign in to upload photos, set your price, and track verification. Your name is never shown to buyers.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link href="/login?next=/seller/listings/new" className={buttonClass("primary", "md")}>
              Sign in
            </Link>
            <Link href="/register" className={buttonClass("outline", "md")}>
              Create account
            </Link>
          </div>
        </div>
      ) : (
      <>
      <ol className="mb-5 grid grid-cols-5 gap-1.5 sm:gap-2">
        {STEPS.map((label, idx) => (
          <li key={label}>
            <button
              type="button"
              onClick={() => idx < step && goTo(idx)}
              disabled={idx > step}
              aria-current={idx === step ? "step" : undefined}
              className={`w-full border-t-4 pt-2 text-left text-xs font-semibold sm:text-sm ${
                idx <= step ? "border-accent text-heading" : "border-line text-ink-muted"
              } ${idx < step ? "cursor-pointer hover:text-accent" : ""}`}
            >
              {label}
            </button>
          </li>
        ))}
      </ol>

      <div key={step} className="rise space-y-8 rounded-xl border border-line bg-surface p-5 sm:p-8">
        {step === 0 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-heading">What are you selling?</h2>
            <div>
              <label className="field-label">Title</label>
              <input aria-label="Title"
                autoFocus
                maxLength={140}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Cambridge IGCSE Physics, 3rd edition"
                className="field"
              />
            </div>
            <div>
              <label className="field-label">Category</label>
              <select aria-label="Category"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="field"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="field-label">Brand (optional)</label>
                <input aria-label="Brand (optional)" value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="Casio, Yonex, Cambridge" className="field" />
              </div>
              <div>
                <label className="field-label">Model (optional)</label>
                <input aria-label="Model (optional)" value={model} onChange={(e) => setModel(e.target.value)} placeholder="fx-991EX" className="field" />
              </div>
            </div>
            <div>
              <label className="field-label">Description</label>
              <textarea aria-label="Description"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe age, usage history, included items, and why someone will love it."
                className="field"
              />
            </div>
          </div>
        )}

        {step === 0 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-heading">Details for {activeCategory?.name || "this category"}</h2>
            {(activeCategory?.attributes || []).length === 0 ? (
              <p className="text-sm text-ink-muted">Nothing extra needed for this category.</p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {(activeCategory?.attributes || []).map((attr) => (
                  <div key={attr.id}>
                    <label className="field-label">
                      {attr.name} {attr.is_required ? "*" : ""}
                    </label>
                    {attr.field_type === "select" ? (
                      <select
                        value={attrValues[attr.id] || ""}
                        onChange={(e) => setAttrValues((p) => ({ ...p, [attr.id]: e.target.value }))}
                        className="field"
                      >
                        <option value="">Select…</option>
                        {(attr.options || []).map((opt) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                    ) : attr.field_type === "boolean" ? (
                      <select
                        value={attrValues[attr.id] || ""}
                        onChange={(e) => setAttrValues((p) => ({ ...p, [attr.id]: e.target.value }))}
                        className="field"
                      >
                        <option value="">Select…</option>
                        <option value="Yes">Yes</option>
                        <option value="No">No</option>
                      </select>
                    ) : (
                      <input
                        value={attrValues[attr.id] || ""}
                        onChange={(e) => setAttrValues((p) => ({ ...p, [attr.id]: e.target.value }))}
                        placeholder={attr.placeholder || `Enter ${attr.name.toLowerCase()}`}
                        className="field"
                      />
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-heading">What condition is it in?</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {(Object.entries(CONDITION_LABELS) as [ConditionDeclared, string][]).map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setCondition(k)}
                  className={`rounded-xl border p-4 text-left transition-all cursor-pointer ${
                    condition === k
                      ? "border-accent bg-ice ring-1 ring-accent"
                      : "border-line bg-surface hover:border-muted-blue"
                  }`}
                >
                  <p className="text-sm font-semibold text-heading">{label}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-heading">Your suggested quality rating</h2>
            <p className="text-sm text-ink-muted">
              Be honest. This is your suggestion. We check the item in person and add our own rating, and buyers see both.
            </p>
            <div className="space-y-2.5">
              {[5, 4, 3, 2, 1].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setSellerRating(n)}
                  className={`flex w-full items-center justify-between rounded-xl border p-4 text-left transition-all cursor-pointer ${
                    sellerRating === n
                      ? "border-accent bg-ice"
                      : "border-line hover:border-muted-blue"
                  }`}
                >
                  <div>
                    <p className="flex items-center gap-1.5 text-sm font-semibold text-heading">
                      <Star className="h-4 w-4 fill-accent text-accent" />
                      {n}/5: {QUALITY_RATING_GUIDE[n].label}
                    </p>
                    <p className="mt-0.5 text-sm text-ink-muted">{QUALITY_RATING_GUIDE[n].description}</p>
                  </div>
                  {sellerRating === n && <CheckCircle2 className="h-5 w-5 text-accent" />}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-heading">Add photos</h2>
            <p className="text-sm text-ink-muted">
              Use real photos of the actual item. JPEG, PNG or WebP, up to 5 MB each. The first one is the cover.
            </p>
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-powder bg-bg p-10 text-center hover:border-accent">
              <UploadCloud className="mb-2 h-8 w-8 text-accent" />
              <span className="text-sm font-medium text-heading">
                {uploading ? "Uploading…" : "Click to upload photos"}
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                className="sr-only"
                onChange={(e) => handleImageUpload(e.target.files)}
              />
            </label>
            {images.length > 0 && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {images.map((img, idx) => (
                  <div key={img.storage_path} className="relative overflow-hidden rounded-lg border border-line">
                    <img src={img.public_url} alt={img.alt_text} className="aspect-square w-full object-cover" />
                    <button
                      type="button"
                      aria-label={`Remove photo ${idx + 1}`}
                      onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx).map((im, i) => ({ ...im, is_primary: i === 0 })))}
                      className="absolute top-1.5 right-1.5 rounded-full bg-surface/95 p-1 text-danger shadow-xs cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-heading">Anything the buyer should know?</h2>
            <div className="flex flex-wrap gap-2">
              {DEFECT_OPTIONS.map((opt) => {
                const active = defects.includes(opt);
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() =>
                      setDefects((prev) =>
                        prev.includes(opt) ? prev.filter((x) => x !== opt) : [...prev, opt]
                      )
                    }
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-medium cursor-pointer ${
                      active
                        ? "border-accent bg-powder text-heading"
                        : "border-line bg-surface text-ink-muted"
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            <div>
              <label className="field-label">Notes on any flaws (optional)</label>
              <textarea aria-label="Notes on any flaws (optional)" rows={3} value={defectNotes} onChange={(e) => setDefectNotes(e.target.value)} className="field" />
            </div>
            <div>
              <label className="field-label">What comes with it (optional)</label>
              <input aria-label="What comes with it (optional)" value={accessories} onChange={(e) => setAccessories(e.target.value)} placeholder="Charger, original box, carry pouch…" className="field" />
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <h2 className="text-lg font-semibold text-heading">Set your price</h2>
            <div>
              <label className="field-label">You want to receive (₹)</label>
              <input aria-label="You want to receive (₹)"
                type="number"
                min={1}
                value={askingPrice}
                onChange={(e) => setAskingPrice(e.target.value)}
                className="field max-w-xs text-lg font-semibold"
              />
            </div>
            <div className="max-w-md space-y-2 rounded-xl border border-powder bg-ice p-5 text-sm">
              <div className="flex justify-between">
                <span className="text-ink">You receive</span>
                <span className="tabular-nums font-semibold">{formatCurrency(pricing.asking_price)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink">Our fee ({pricing.commission_rate}%)</span>
                <span className="tabular-nums font-semibold">{formatCurrency(pricing.commission_amount)}</span>
              </div>
              <div className="flex justify-between border-t border-powder pt-2 text-base font-bold text-heading">
                <span>Buyer pays</span>
                <span className="tabular-nums">{formatCurrency(pricing.buyer_total)}</span>
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-heading">Two things to confirm</h2>
            <label className="flex items-start gap-3 rounded-xl border border-line bg-bg p-4 text-sm text-ink">
              <input type="checkbox" checked={ownershipDeclared} onChange={(e) => setOwnershipDeclared(e.target.checked)} className="mt-0.5 h-4 w-4 accent-accent" />
              <span>I declare that I legitimately own this item (or have explicit authority to sell it) and that it does not violate the Prohibited Products Policy.</span>
            </label>
            <label className="flex items-start gap-3 rounded-xl border border-line bg-bg p-4 text-sm text-ink">
              <input type="checkbox" checked={depositConfirmed} onChange={(e) => setDepositConfirmed(e.target.checked)} className="mt-0.5 h-4 w-4 accent-accent" />
              <span>I confirm that I will physically deposit this item at the thrift room (AS 1, IGCSE High School Block, Third Floor) for inspection and QR tagging before it goes live.</span>
            </label>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-heading">
              <ShieldCheck className="h-5 w-5 text-accent" /> Review & Submit
            </h2>
            <div className="grid gap-4 rounded-xl border border-line bg-bg p-5 text-sm sm:grid-cols-2">
              <div><span className="text-ink-muted">Title:</span> <strong>{title || "—"}</strong></div>
              <div><span className="text-ink-muted">Category:</span> <strong>{activeCategory?.name || "—"}</strong></div>
              <div><span className="text-ink-muted">Condition:</span> <strong>{CONDITION_LABELS[condition]}</strong></div>
              <div><span className="text-ink-muted">Seller Rating:</span> <strong>{sellerRating}/5</strong></div>
              <div><span className="text-ink-muted">Photos uploaded:</span> <strong>{images.length}</strong></div>
              <div><span className="text-ink-muted">Buyer price:</span> <strong>{formatCurrency(pricing.buyer_total)}</strong> (Seller gets {formatCurrency(pricing.seller_receives)})</div>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="mt-8 flex items-center justify-between border-t border-line pt-6">
          <Button
            variant="outline"
            onClick={() => goTo(step - 1)}
            className={step === 0 ? "invisible" : ""}
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </Button>
          {step < STEPS.length - 1 ? (
            <Button variant="primary" onClick={handleNext}>
              Next <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button variant="primary" isLoading={submitting} onClick={handleSubmit}>
              Submit listing
            </Button>
          )}
        </div>
      </div>
      </>
      )}
    </DashboardShell>
  );
}
