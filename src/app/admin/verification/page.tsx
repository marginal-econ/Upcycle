"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { ArrowLeft, Check, Clock3, Search, ShieldCheck, Trash2, XCircle } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { ADMIN_NAV } from "@/components/admin/AdminNav";
import { useAuth } from "@/components/providers/AuthProvider";
import { ProductGallery } from "@/components/products/ProductGallery";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/Badge";
import { StarRating, StarRatingInput } from "@/components/ui/StarRating";
import { cn, formatCurrency } from "@/lib/utils";
import { CONDITION_LABELS, DEFECT_OPTIONS, QUALITY_RATING_GUIDE, type ConditionDeclared, type Product } from "@/types/database";

const TO_CHECK = ["awaiting_deposit", "received", "awaiting_verification", "under_verification"];
const CHECKED = ["available", "rejected"];

const CHECKS = [
  ["identity", "The item is here and matches the listing"],
  ["photos", "The photos show this exact item"],
  ["description", "The description is accurate"],
  ["condition", "I looked it over for wear and damage"],
  ["function", "It works, or there's nothing to test"],
  ["complete", "Everything the seller listed is included"],
] as const;

type Outcome = "approve" | "reject" | "hold";

export default function AdminVerificationPage() {
  const { user, canVerify, isAdmin, roles, loading: authLoading } = useAuth();
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"todo" | "done">("todo");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await createClient()
      .from("upscycle_products")
      .select("*, category:upscycle_categories(id,name,slug), images:upscycle_product_images(id,public_url,is_primary,sort_order)")
      .in("status", [...TO_CHECK, ...CHECKED])
      .order("created_at", { ascending: true });
    if (error) toast.error(error.message);
    setItems((data || []) as Product[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (canVerify) void Promise.resolve().then(load);
  }, [canVerify, load]);

  const counts = {
    todo: items.filter((p) => TO_CHECK.includes(p.status)).length,
    done: items.filter((p) => CHECKED.includes(p.status)).length,
  };
  const visible = useMemo(() => {
    const s = search.trim().toLowerCase();
    return items.filter(
      (p) =>
        (tab === "todo" ? TO_CHECK : CHECKED).includes(p.status) &&
        (!s || `${p.title} ${p.listing_code} ${p.brand ?? ""}`.toLowerCase().includes(s))
    );
  }, [items, tab, search]);
  const selected = items.find((p) => p.id === selectedId);

  return (
    <DashboardShell title="Admin" items={ADMIN_NAV}>
      <h1 className="page-title mb-2">Rate items</h1>
      <p className="mb-6 max-w-2xl text-ink-muted">
        Check each item in person, then give it our rating. Buyers see it next to the seller&apos;s own.
      </p>

      {!authLoading && !canVerify ? (
        <p className="rounded-xl border border-line bg-surface p-6 text-ink">
          Your account can&apos;t rate items. Ask an owner to add you to the team.
        </p>
      ) : (
        <div className="grid items-start gap-6 xl:grid-cols-[20rem_minmax(0,1fr)]">
          <section aria-label="Items" className={cn("min-w-0", selected && "max-xl:hidden")}>
            <div className="flex gap-1 rounded-lg bg-ice p-1">
              {([["todo", "To check"], ["done", "Checked"]] as const).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={tab === key}
                  onClick={() => {
                    setTab(key);
                    setSelectedId(null);
                  }}
                  className={cn(
                    "h-9 flex-1 rounded-md text-sm font-semibold cursor-pointer",
                    tab === key ? "bg-surface text-heading shadow-xs" : "text-ink-muted hover:text-heading"
                  )}
                >
                  {label} ({counts[key]})
                </button>
              ))}
            </div>
            <div className="relative mt-3">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Find an item" placeholder="Name or listing code" className="field pl-9" />
            </div>
            <ul className="mt-3 space-y-2">
              {visible.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    aria-pressed={selectedId === p.id}
                    onClick={() => setSelectedId(p.id)}
                    className={cn(
                      "flex w-full gap-3 rounded-xl border p-3 text-left transition-colors cursor-pointer",
                      selectedId === p.id ? "border-accent bg-ice" : "border-line bg-surface hover:border-muted-blue"
                    )}
                  >
                    <span className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-ice">
                      {p.images?.[0] && <img src={p.images[0].public_url} alt="" className="h-full w-full object-cover" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="line-clamp-2 text-sm leading-snug font-semibold text-heading">{p.title}</span>
                      <span className="mt-1 block text-xs text-ink-muted">
                        Seller {p.seller_quality_rating}/5
                        {p.verifier_quality_rating ? `, us ${p.verifier_quality_rating}/5` : ""}
                      </span>
                      <StatusBadge status={p.status} className="mt-1.5" />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            {visible.length === 0 && (
              <p className="mt-3 rounded-xl border border-dashed border-line bg-surface p-8 text-center text-sm text-ink-muted">
                {loading ? "Loading items…" : search ? "No items match that search." : tab === "todo" ? "All caught up. Nothing to check." : "Nothing has been checked yet."}
              </p>
            )}
          </section>

          <section aria-label="Rating" className={cn("min-w-0", !selected && "max-xl:hidden")}>
            {selected ? (
              <RatingForm
                key={selected.id}
                product={selected}
                isAdmin={isAdmin}
                isOwnItem={selected.seller_id === user?.id && !roles.includes("super_admin")}
                onBack={() => setSelectedId(null)}
                onSaved={() => {
                  setSelectedId(null);
                  void load();
                }}
              />
            ) : (
              <p className="rounded-xl border border-dashed border-line bg-surface p-12 text-center text-sm text-ink-muted">
                Pick an item to rate it.
              </p>
            )}
          </section>
        </div>
      )}
    </DashboardShell>
  );
}

function RatingForm({ product, isAdmin, isOwnItem, onBack, onSaved }: { product: Product; isAdmin: boolean; isOwnItem: boolean; onBack: () => void; onSaved: () => void }) {
  // Start blank on purpose: our rating shouldn't be nudged by the seller's.
  const [rating, setRating] = useState(0);
  const [condition, setCondition] = useState<ConditionDeclared | "">("");
  const [checks, setChecks] = useState<Record<string, boolean>>({});
  const [defects, setDefects] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [internalNotes, setInternalNotes] = useState("");
  const [busy, setBusy] = useState<Outcome | "delete" | null>(null);

  const handleDelete = async () => {
    if (!window.confirm(`Permanently delete "${product.title}" (${product.listing_code})? This cannot be undone.`)) {
      return;
    }
    setBusy("delete");
    try {
      const { error } = await createClient()
        .from("upscycle_products")
        .delete()
        .eq("id", product.id);
      if (error) {
        toast.error(error.message);
        return;
      }
      toast.success(`Deleted ${product.listing_code}`);
      onSaved();
    } catch {
      toast.error("Couldn't delete the product. Check your connection and try again.");
    } finally {
      setBusy(null);
    }
  };

  const images = [...(product.images || [])].sort((a, b) => a.sort_order - b.sort_order);
  const remaining = CHECKS.filter(([k]) => !checks[k]).length;
  const gap = rating ? rating - product.seller_quality_rating : 0;

  const save = async (outcome: Outcome) => {
    const problem = !rating
      ? "Choose our rating."
      : !condition
        ? "Choose the condition."
        : outcome === "approve" && remaining
          ? "Tick every check before approving."
          : outcome !== "approve" && !notes.trim()
            ? "Add a note so the seller knows why."
            : null;
    if (problem) {
      toast.error(problem);
      return;
    }
    setBusy(outcome);
    try {
      const { data, error } = await createClient().rpc("upscycle_record_inspection", {
        p_product_id: product.id,
        p_rating: rating,
        p_condition: condition,
        p_outcome: outcome,
        p_checks: checks,
        p_defects: defects,
        p_notes: notes.trim(),
        p_internal_notes: internalNotes.trim(),
      });
      if (error) {
        toast.error(
          error.code === "PGRST202" ? "Ratings aren't set up yet. Run migration 0008 in Supabase first." : error.message
        );
        return;
      }
      toast.success(
        outcome === "approve"
          ? `Rated ${rating}/5 and live. Stock code ${data?.inventory_code}`
          : outcome === "reject"
            ? "Rejected. The seller has been told why."
            : "On hold. The seller has been told why."
      );
      onSaved();
    } catch {
      toast.error("Couldn't save the rating. Check your connection and try again.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="menu-in rounded-xl border border-line bg-surface p-5 sm:p-7">
      <button type="button" onClick={onBack} className="mb-4 inline-flex h-9 items-center gap-1.5 text-sm font-semibold text-accent xl:hidden cursor-pointer">
        <ArrowLeft className="h-4 w-4" /> All items
      </button>

      <div className="grid gap-6 md:grid-cols-[15rem_minmax(0,1fr)]">
        <ProductGallery images={images.map((i) => ({ id: i.id, url: i.public_url }))} title={product.title} />
        <div className="min-w-0">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-mono text-xs text-ink-muted">{product.listing_code}</p>
              <h2 className="mt-1 text-xl font-semibold text-heading">{product.title}</h2>
            </div>
            {isAdmin && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                isLoading={busy === "delete"}
                disabled={busy !== null}
                onClick={handleDelete}
                className="shrink-0 border-danger/40 text-danger hover:bg-danger-bg"
              >
                <Trash2 className="h-4 w-4" /> Delete
              </Button>
            )}
          </div>
          <p className="mt-1 text-sm text-ink-muted">Seller wants {formatCurrency(product.asking_price)}</p>
          <div className="mt-4 rounded-lg bg-ice p-4">
            <h3 className="font-sans text-sm font-semibold tracking-normal text-heading">What the seller says</h3>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink">
              <StarRating value={product.seller_quality_rating} />
              <span>
                {product.seller_quality_rating}/5, {CONDITION_LABELS[product.condition_declared]}
              </span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-ink">{product.description}</p>
            {(product.defects_disclosure?.length > 0 || product.defect_notes) && (
              <p className="mt-2 text-sm text-warning">
                Flaws: {[...(product.defects_disclosure || []), product.defect_notes].filter(Boolean).join(", ")}
              </p>
            )}
            {product.accessories_included && <p className="mt-2 text-sm text-ink">Includes: {product.accessories_included}</p>}
          </div>
          {product.verifier_quality_rating && (
            <p className="mt-3 text-sm text-ink-muted">We last rated this {product.verifier_quality_rating}/5. Saving again replaces it.</p>
          )}
        </div>
      </div>

      {isOwnItem ? (
        <p className="mt-7 rounded-lg bg-warning-bg p-4 text-sm text-warning">
          This is your own item, so another team member needs to rate it.
        </p>
      ) : (
        <div className="mt-7 space-y-7 border-t border-line pt-7">
          <fieldset>
            <legend className="mb-3 text-lg font-semibold text-heading">Check it in person</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {CHECKS.map(([key, label]) => (
                <label
                  key={key}
                  className={cn(
                    "flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 text-sm text-ink transition-colors",
                    checks[key] ? "border-accent bg-ice" : "border-line hover:border-muted-blue"
                  )}
                >
                  <input
                    type="checkbox"
                    checked={Boolean(checks[key])}
                    onChange={(e) => setChecks((c) => ({ ...c, [key]: e.target.checked }))}
                    className="h-5 w-5 shrink-0 accent-accent"
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>

          <div>
            <h3 className="mb-3 text-lg font-semibold text-heading">Our rating</h3>
            <StarRatingInput value={rating} onChange={setRating} />
            <p className="mt-2 min-h-10 text-sm text-ink-muted">
              {rating ? (
                <>
                  <strong className="text-heading">{QUALITY_RATING_GUIDE[rating].label}.</strong> {QUALITY_RATING_GUIDE[rating].description}{" "}
                  {gap === 0 ? "Same as the seller." : `${Math.abs(gap)} ${gap < 0 ? "lower" : "higher"} than the seller.`}
                </>
              ) : (
                "Rate what you see, not what the listing says."
              )}
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="v-condition" className="field-label">Condition</label>
              <select id="v-condition" value={condition} onChange={(e) => setCondition(e.target.value as ConditionDeclared)} className="field">
                <option value="" disabled>Choose one</option>
                {Object.entries(CONDITION_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </div>
          </div>

          <fieldset>
            <legend className="field-label">Flaws you found</legend>
            <div className="flex flex-wrap gap-2">
              {DEFECT_OPTIONS.map((d) => {
                const on = defects.includes(d);
                return (
                  <button
                    key={d}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setDefects((p) => (on ? p.filter((x) => x !== d) : [...p, d]))}
                    className={cn(
                      "inline-flex h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-medium cursor-pointer",
                      on ? "bg-navy text-white" : "bg-ice text-ink hover:bg-powder"
                    )}
                  >
                    {on && <Check className="h-4 w-4" />}
                    {d}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="v-notes" className="field-label">Note for buyers and the seller</label>
              <textarea id="v-notes" rows={3} maxLength={1000} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Small scuff on the left side. Works perfectly." className="field" />
            </div>
            <div>
              <label htmlFor="v-internal" className="field-label">Private note for the team</label>
              <textarea id="v-internal" rows={3} maxLength={1000} value={internalNotes} onChange={(e) => setInternalNotes(e.target.value)} className="field" />
            </div>
          </div>

          <div className="flex flex-wrap gap-3 border-t border-line pt-6">
            <Button size="lg" isLoading={busy === "approve"} disabled={busy !== null} onClick={() => save("approve")}>
              <ShieldCheck className="h-5 w-5" /> {product.status === "available" ? "Save new rating" : "Approve and put on sale"}
            </Button>
            <Button size="lg" variant="outline" isLoading={busy === "hold"} disabled={busy !== null} onClick={() => save("hold")}>
              <Clock3 className="h-5 w-5" /> Hold
            </Button>
            <Button size="lg" variant="ghost" className="text-danger hover:bg-danger-bg hover:text-danger" isLoading={busy === "reject"} disabled={busy !== null} onClick={() => save("reject")}>
              <XCircle className="h-5 w-5" /> Reject
            </Button>
            {remaining > 0 && (
              <p className="flex items-center gap-1.5 text-sm text-ink-muted">
                {remaining} {remaining === 1 ? "check" : "checks"} left before you can approve
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
