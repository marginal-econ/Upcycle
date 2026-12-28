"use client";

import React, { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { UploadCloud, X, CheckCircle2, ArrowLeft, ArrowRight, Star, ShieldCheck } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { SELLER_NAV } from "@/app/seller/page";
import { useAuth } from "@/components/providers/AuthProvider";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import {
  CONDITION_LABELS,
  QUALITY_RATING_GUIDE,
  type Category,
  type CommissionRule,
  type ConditionDeclared,
} from "@/types/database";
import { calculatePriceBreakdown, resolveCommissionRule } from "@/lib/pricing/commission";
import { formatCurrency } from "@/lib/utils";

const STEPS = [
  "Identity",
  "Attributes",
  "Condition",
  "Quality Rating",
  "Photographs",
  "Defects",
  "Pricing",
  "Deposit",
  "Review",
];

const DEFECT_OPTIONS = [
  "Minor scratches",
  "Visible wear",
  "Missing accessories/parts",
  "Cosmetic dent or mark",
  "Functional quirk",
  "Packaging worn/missing",
];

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
  const { user } = useAuth();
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
  const [askingPrice, setAskingPrice] = useState<string>("500");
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
      setStep(4);
      return;
    }
    if (!ownershipDeclared || !depositConfirmed) {
      toast.error("Please confirm ownership and physical deposit declarations.");
      setStep(7);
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
    <DashboardShell title="Seller Studio" subtitle="Universal Listing Wizard" items={SELLER_NAV}>
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#2864A8]">
          Step {step + 1} of {STEPS.length}
        </p>
        <h1 className="mt-1 text-2xl font-semibold text-[#102A43]">List an Item on UPCYCLE</h1>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {STEPS.map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => setStep(idx)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                idx === step
                  ? "bg-[#102A43] text-white"
                  : idx < step
                  ? "bg-[#DCEAF7] text-[#102A43]"
                  : "bg-white text-[#728096] border border-[#E2E8F0]"
              }`}
            >
              {idx + 1}. {label}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
        {step === 0 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-[#102A43]">Product Identity</h2>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#263746]">Product Title *</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Sony WH-1000XM4 Wireless Headphones"
                className="h-10 w-full rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] px-3 text-sm focus:border-[#2864A8] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#263746]">Category *</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="h-10 w-full rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] px-3 text-sm focus:border-[#2864A8] focus:bg-white focus:outline-none"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#263746]">Brand</label>
                <input value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="Sony, Levi's, Fender…" className="h-10 w-full rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] px-3 text-sm" />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#263746]">Model</label>
                <input value={model} onChange={(e) => setModel(e.target.value)} placeholder="Optional model number" className="h-10 w-full rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] px-3 text-sm" />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#263746]">Written Description * (min. 10 chars)</label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe age, usage history, included items, and why someone will love it."
                className="w-full rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] p-3 text-sm focus:border-[#2864A8] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-[#102A43]">
              Category Attributes ({activeCategory?.name || "General"})
            </h2>
            {(activeCategory?.attributes || []).length === 0 ? (
              <p className="text-sm text-[#728096]">No extra required attributes for this category. Click Next to continue.</p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {(activeCategory?.attributes || []).map((attr) => (
                  <div key={attr.id}>
                    <label className="mb-1.5 block text-xs font-medium text-[#263746]">
                      {attr.name} {attr.is_required ? "*" : ""}
                    </label>
                    {attr.field_type === "select" ? (
                      <select
                        value={attrValues[attr.id] || ""}
                        onChange={(e) => setAttrValues((p) => ({ ...p, [attr.id]: e.target.value }))}
                        className="h-10 w-full rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] px-3 text-sm"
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
                        className="h-10 w-full rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] px-3 text-sm"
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
                        className="h-10 w-full rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] px-3 text-sm"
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
            <h2 className="text-lg font-semibold text-[#102A43]">Condition Declaration *</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {(Object.entries(CONDITION_LABELS) as [ConditionDeclared, string][]).map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setCondition(k)}
                  className={`rounded-xl border p-4 text-left transition-all cursor-pointer ${
                    condition === k
                      ? "border-[#2864A8] bg-[#F1F6FB] ring-1 ring-[#2864A8]"
                      : "border-[#E2E8F0] bg-white hover:border-[#6E91B8]"
                  }`}
                >
                  <p className="text-sm font-semibold text-[#102A43]">{label}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-[#102A43]">Seller Quality Rating (1–5) *</h2>
            <p className="text-xs text-[#728096]">
              This is your honest self-assessment. It is stored and displayed separately from the
              independent UPCYCLE verifier&apos;s rating.
            </p>
            <div className="space-y-2.5">
              {[5, 4, 3, 2, 1].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setSellerRating(n)}
                  className={`flex w-full items-center justify-between rounded-xl border p-4 text-left transition-all cursor-pointer ${
                    sellerRating === n
                      ? "border-[#2864A8] bg-[#F1F6FB]"
                      : "border-[#E2E8F0] hover:border-[#6E91B8]"
                  }`}
                >
                  <div>
                    <p className="flex items-center gap-1.5 text-sm font-semibold text-[#102A43]">
                      <Star className="h-4 w-4 fill-[#2864A8] text-[#2864A8]" />
                      {n}/5 — {QUALITY_RATING_GUIDE[n].label}
                    </p>
                    <p className="mt-0.5 text-xs text-[#728096]">{QUALITY_RATING_GUIDE[n].description}</p>
                  </div>
                  {sellerRating === n && <CheckCircle2 className="h-5 w-5 text-[#2864A8]" />}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-[#102A43]">Actual Product Photographs *</h2>
            <p className="text-xs text-[#728096]">
              Upload at least one real photograph of the item (JPEG, PNG, or WebP, max 5 MB each).
            </p>
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#DCEAF7] bg-[#F7F9FC] p-10 text-center hover:border-[#2864A8]">
              <UploadCloud className="mb-2 h-8 w-8 text-[#2864A8]" />
              <span className="text-sm font-medium text-[#102A43]">
                {uploading ? "Uploading to Supabase Storage…" : "Click to upload photos"}
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                className="hidden"
                onChange={(e) => handleImageUpload(e.target.files)}
              />
            </label>
            {images.length > 0 && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {images.map((img, idx) => (
                  <div key={img.storage_path} className="relative overflow-hidden rounded-lg border border-[#E2E8F0]">
                    <img src={img.public_url} alt={img.alt_text} className="aspect-square w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                      className="absolute top-1.5 right-1.5 rounded-full bg-white/90 p-1 text-red-600 shadow-xs cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {step === 5 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-[#102A43]">Defect & Accessories Disclosure</h2>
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
                        ? "border-[#2864A8] bg-[#DCEAF7] text-[#102A43]"
                        : "border-[#E2E8F0] bg-white text-[#728096]"
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#263746]">Additional defect notes</label>
              <textarea rows={3} value={defectNotes} onChange={(e) => setDefectNotes(e.target.value)} className="w-full rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] p-3 text-sm" />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#263746]">Accessories included</label>
              <input value={accessories} onChange={(e) => setAccessories(e.target.value)} placeholder="Charger, original box, carry pouch…" className="h-10 w-full rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] px-3 text-sm" />
            </div>
          </div>
        )}

        {step === 6 && (
          <div className="space-y-5">
            <h2 className="text-lg font-semibold text-[#102A43]">Pricing & Commission Preview</h2>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#263746]">Your Asking Price (₹) *</label>
              <input
                type="number"
                min={1}
                value={askingPrice}
                onChange={(e) => setAskingPrice(e.target.value)}
                className="h-12 w-full max-w-xs rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] px-4 text-lg font-semibold text-[#102A43]"
              />
            </div>
            <div className="max-w-md space-y-2 rounded-xl border border-[#DCEAF7] bg-[#F1F6FB] p-5 text-sm">
              <div className="flex justify-between">
                <span className="text-[#263746]">Seller asking price</span>
                <span className="tabular-nums font-semibold">{formatCurrency(pricing.asking_price)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#263746]">Platform commission ({pricing.commission_rate}%)</span>
                <span className="tabular-nums font-semibold">{formatCurrency(pricing.commission_amount)}</span>
              </div>
              <div className="flex justify-between border-t border-[#DCEAF7] pt-2 text-base font-bold text-[#102A43]">
                <span>Buyer pays</span>
                <span className="tabular-nums">{formatCurrency(pricing.buyer_total)}</span>
              </div>
              <p className="pt-1 text-xs text-[#163A5F]">
                You receive: <strong>{formatCurrency(pricing.seller_receives)}</strong> upon sale completion.
              </p>
            </div>
          </div>
        )}

        {step === 7 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-[#102A43]">Declarations & Thrift-Room Deposit</h2>
            <label className="flex items-start gap-3 rounded-xl border border-[#E2E8F0] bg-[#F7F9FC] p-4 text-sm text-[#263746]">
              <input type="checkbox" checked={ownershipDeclared} onChange={(e) => setOwnershipDeclared(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#2864A8]" />
              <span>I declare that I legitimately own this item (or have explicit authority to sell it) and that it does not violate the Prohibited Products Policy.</span>
            </label>
            <label className="flex items-start gap-3 rounded-xl border border-[#E2E8F0] bg-[#F7F9FC] p-4 text-sm text-[#263746]">
              <input type="checkbox" checked={depositConfirmed} onChange={(e) => setDepositConfirmed(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#2864A8]" />
              <span>I confirm that I will physically deposit this item at the CS Academy thrift store (exact room announced soon) for inspection and QR tagging before it goes live.</span>
            </label>
          </div>
        )}

        {step === 8 && (
          <div className="space-y-4">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-[#102A43]">
              <ShieldCheck className="h-5 w-5 text-[#2864A8]" /> Review & Submit
            </h2>
            <div className="grid gap-4 rounded-xl border border-[#E2E8F0] bg-[#F7F9FC] p-5 text-sm sm:grid-cols-2">
              <div><span className="text-[#728096]">Title:</span> <strong>{title || "—"}</strong></div>
              <div><span className="text-[#728096]">Category:</span> <strong>{activeCategory?.name || "—"}</strong></div>
              <div><span className="text-[#728096]">Condition:</span> <strong>{CONDITION_LABELS[condition]}</strong></div>
              <div><span className="text-[#728096]">Seller Rating:</span> <strong>{sellerRating}/5</strong></div>
              <div><span className="text-[#728096]">Photos uploaded:</span> <strong>{images.length}</strong></div>
              <div><span className="text-[#728096]">Buyer price:</span> <strong>{formatCurrency(pricing.buyer_total)}</strong> (Seller gets {formatCurrency(pricing.seller_receives)})</div>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="mt-8 flex items-center justify-between border-t border-[#E2E8F0] pt-6">
          <Button
            variant="outline"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
          >
            <ArrowLeft className="h-4 w-4" /> Previous
          </Button>
          {step < STEPS.length - 1 ? (
            <Button variant="navy" onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}>
              Next <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button variant="primary" isLoading={submitting} onClick={handleSubmit}>
              Submit Listing
            </Button>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
