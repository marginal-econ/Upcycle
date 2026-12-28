import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { calculatePriceBreakdown, resolveCommissionRule } from "@/lib/pricing/commission";
import type { CommissionRule } from "@/types/database";

const IN_PERSON_MAX_AMOUNT = 6000;

export async function GET() {
  const supabase = await createServerSupabaseClient();
  const { data: authData } = await supabase.auth.getUser();
  if (!authData.user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("upscycle_reservations")
    .select("*, product:upscycle_products(id, title, slug, listing_code, condition_declared, images:upscycle_product_images(public_url, is_primary))")
    .eq("buyer_id", authData.user.id)
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ reservations: data || [] });
}

export async function POST(req: NextRequest) {
  const supabase = await createServerSupabaseClient();
  const { data: authData } = await supabase.auth.getUser();
  if (!authData.user) {
    return NextResponse.json({ error: "Please sign in to reserve an item." }, { status: 401 });
  }

  const { product_id, hold_hours = 48 } = await req.json();
  if (!product_id) {
    return NextResponse.json({ error: "product_id is required." }, { status: 400 });
  }

  // Enforce compulsory online payment above ₹6,000 authoritatively on the server
  const { data: product } = await supabase
    .from("upscycle_products")
    .select("id, category_id, asking_price, display_price, status")
    .eq("id", product_id)
    .maybeSingle();

  if (!product) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  const { data: rules } = await supabase
    .from("upscycle_commission_rules")
    .select("*")
    .eq("is_active", true);

  const resolved = resolveCommissionRule((rules || []) as CommissionRule[], product.category_id);
  const pricing = calculatePriceBreakdown(product.asking_price, resolved.rate, resolved.minimumFee, resolved.ruleId);

  if (pricing.buyer_total > IN_PERSON_MAX_AMOUNT) {
    return NextResponse.json(
      { error: "Online payment is compulsory for orders above ₹6,000. Please use Buy Now." },
      { status: 400 }
    );
  }

  const { data, error } = await supabase.rpc("upscycle_reserve_product", {
    p_product_id: product_id,
    p_buyer_id: authData.user.id,
    p_hold_hours: Number(hold_hours),
  });

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  const result = data as { ok: boolean; message?: string };
  if (!result?.ok) {
    return NextResponse.json(result, { status: 409 });
  }

  return NextResponse.json(result, { status: 201 });
}
