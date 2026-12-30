import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createListingSchema } from "@/lib/validation/schemas";
import { calculatePriceBreakdown, resolveCommissionRule } from "@/lib/pricing/commission";
import { generateCode, slugify } from "@/lib/utils";
import type { CommissionRule } from "@/types/database";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category") || undefined;
  const search = searchParams.get("q") || undefined;
  const condition = searchParams.get("condition") || undefined;
  const sort = searchParams.get("sort") || "newest";
  const limit = Math.min(Number(searchParams.get("limit") || 40), 100);

  const supabase = await createServerSupabaseClient();
  // Explicit public fields only: never expose seller_id or supplier identity.
  let query = supabase
    .from("upscycle_products")
    .select(`
      id,
      school_id,
      category_id,
      subcategory_id,
      listing_code,
      title,
      slug,
      brand,
      model,
      description,
      condition_declared,
      seller_quality_rating,
      verifier_quality_rating,
      verifier_rating_agreement,
      defects_disclosure,
      defect_notes,
      accessories_included,
      asking_price,
      display_price,
      verification_status,
      status,
      is_featured,
      is_unique_find,
      published_at,
      view_count,
      created_at,
      updated_at,
      category:upscycle_categories(id, name, slug, default_commission_rate),
      images:upscycle_product_images(id, public_url, alt_text, sort_order, is_primary)
    `)
    .in("status", ["available", "reserved"])
    .limit(limit);

  if (condition) query = query.eq("condition_declared", condition);
  if (search) {
    const tokens = search
      .replace(/[,()%_]/g, " ")
      .trim()
      .split(/\s+/)
      .filter((t) => t.length >= 2)
      .slice(0, 5);
    for (const t of tokens) {
      query = query.or(
        `title.ilike.%${t}%,description.ilike.%${t}%,brand.ilike.%${t}%,model.ilike.%${t}%,listing_code.ilike.%${t}%`
      );
    }
  }

  switch (sort) {
    case "price_asc":
      query = query.order("asking_price", { ascending: true });
      break;
    case "price_desc":
      query = query.order("asking_price", { ascending: false });
      break;
    case "oldest":
      query = query.order("created_at", { ascending: true });
      break;
    default:
      query = query.order("created_at", { ascending: false });
  }

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message, code: error.code }, { status: 400 });
  }

  let items = data || [];
  if (category) {
    items = items.filter((p) => {
      const cat = p.category as unknown as { slug?: string } | null;
      return cat?.slug === category;
    });
  }

  return NextResponse.json({ items, count: items.length });
}

export async function POST(req: NextRequest) {
  const supabase = await createServerSupabaseClient();
  const { data: authData } = await supabase.auth.getUser();
  if (!authData.user) {
    return NextResponse.json({ error: "Authentication required to create a listing." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = createListingSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    const friendly = firstIssue
      ? `${firstIssue.path.join(".") || "Listing"}: ${firstIssue.message}`
      : "Validation failed";
    return NextResponse.json(
      { error: friendly, details: parsed.error.flatten() },
      { status: 422 }
    );
  }

  const input = parsed.data;
  const userId = authData.user.id;

  // Ensure profile exists (sync School ID & name from auth metadata)
  await supabase.from("upscycle_profiles").upsert(
    {
      id: userId,
      email: authData.user.email || "",
      full_name: (authData.user.user_metadata?.full_name as string) || authData.user.email?.split("@")[0] || "Member",
      student_identifier: (authData.user.user_metadata?.student_identifier as string) || null,
    },
    { onConflict: "id" }
  );

  // Prohibited keyword moderation check
  const textToScan = `${input.title} ${input.description} ${input.brand} ${input.model}`.toLowerCase();
  const { data: keywords } = await supabase
    .from("upscycle_prohibited_keywords")
    .select("keyword, action, reason")
    .eq("is_active", true);

  let moderationStatus: "clear" | "flagged" | "blocked" = "clear";
  let moderationReason: string | null = null;
  for (const kw of keywords || []) {
    if (textToScan.includes(kw.keyword.toLowerCase())) {
      if (kw.action === "block") {
        moderationStatus = "blocked";
        moderationReason = `Blocked keyword "${kw.keyword}": ${kw.reason}`;
        break;
      } else {
        moderationStatus = "flagged";
        moderationReason = `Flagged keyword "${kw.keyword}": ${kw.reason}`;
      }
    }
  }

  if (moderationStatus === "blocked") {
    return NextResponse.json(
      { error: "This listing violates our prohibited-products policy.", reason: moderationReason },
      { status: 400 }
    );
  }

  // Server-side commission calculation
  const { data: rules } = await supabase
    .from("upscycle_commission_rules")
    .select("*")
    .eq("is_active", true);

  const resolved = resolveCommissionRule((rules || []) as CommissionRule[], input.category_id);
  const pricing = calculatePriceBreakdown(input.asking_price, resolved.rate, resolved.minimumFee, resolved.ruleId);

  const listingCode = generateCode("LST");
  const uniqueSlug = `${slugify(input.title)}-${listingCode.toLowerCase().slice(-6)}`;

  const { data: product, error: prodErr } = await supabase
    .from("upscycle_products")
    .insert({
      seller_id: userId,
      category_id: input.category_id,
      subcategory_id: input.subcategory_id || null,
      listing_code: listingCode,
      title: input.title,
      slug: uniqueSlug,
      brand: input.brand || null,
      model: input.model || null,
      description: input.description,
      condition_declared: input.condition_declared,
      seller_quality_rating: input.seller_quality_rating,
      defects_disclosure: input.defects_disclosure,
      defect_notes: input.defect_notes || "",
      accessories_included: input.accessories_included || "",
      asking_price: pricing.asking_price,
      display_price: pricing.buyer_total,
      commission_rate_preview: pricing.commission_rate,
      ownership_declared: input.ownership_declared,
      deposit_confirmed: input.deposit_confirmed,
      verification_status: "pending_deposit",
      moderation_status: moderationStatus,
      moderation_reason: moderationReason,
      status: "awaiting_deposit",
    })
    .select()
    .single();

  if (prodErr || !product) {
    return NextResponse.json({ error: prodErr?.message || "Failed to save listing." }, { status: 400 });
  }

  // Save images
  if (input.images.length > 0) {
    await supabase.from("upscycle_product_images").insert(
      input.images.map((img, idx) => ({
        product_id: product.id,
        storage_path: img.storage_path,
        public_url: img.public_url,
        alt_text: img.alt_text || input.title,
        sort_order: idx,
        is_primary: idx === 0 || img.is_primary,
        file_size_bytes: img.file_size_bytes,
        mime_type: img.mime_type,
      }))
    );
  }

  // Save dynamic attributes
  if (input.attributes && input.attributes.length > 0) {
    await supabase.from("upscycle_product_attributes").insert(
      input.attributes.map((a) => ({
        product_id: product.id,
        attribute_id: a.attribute_id || null,
        attribute_name: a.attribute_name,
        attribute_value: a.attribute_value,
      }))
    );
  }

  // Save seller self-assessment separately from verifier assessment
  await supabase.from("upscycle_product_condition_assessments").insert({
    product_id: product.id,
    assessor_id: userId,
    assessor_type: "seller",
    rating: input.seller_quality_rating,
    condition_label: input.condition_declared,
    defects: input.defects_disclosure,
    notes: input.defect_notes || "",
  });

  // Notify seller
  await supabase.from("upscycle_notifications").insert({
    user_id: userId,
    category: "listing",
    title: `Listing submitted: ${listingCode}`,
    body: `Please deposit "${input.title}" at the thrift room for physical inspection.`,
    link_url: `/seller/deposit?listing=${listingCode}`,
  });

  return NextResponse.json({ ok: true, product, pricing }, { status: 201 });
}
