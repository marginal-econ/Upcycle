import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createPaymentIntent } from "@/lib/payments/adapter";
import { calculatePriceBreakdown, resolveCommissionRule } from "@/lib/pricing/commission";
import type { CommissionRule } from "@/types/database";

export async function POST(req: NextRequest) {
  const supabase = await createServerSupabaseClient();
  const { data: authData } = await supabase.auth.getUser();
  if (!authData.user) {
    return NextResponse.json({ error: "Please sign in to complete your purchase." }, { status: 401 });
  }

  const { product_id, idempotency_key } = await req.json();
  if (!product_id || !idempotency_key) {
    return NextResponse.json({ error: "product_id and idempotency_key are required." }, { status: 400 });
  }

  // Online payments (Razorpay) are under maintenance until live credentials are enabled
  if (process.env.NEXT_PUBLIC_PAYMENT_LIVE_ENABLED !== "true") {
    return NextResponse.json(
      { error: "Online payments (Razorpay) are currently under maintenance. Please reserve and pay in person." },
      { status: 503 }
    );
  }

  // Server checks product availability and calculates price authoritatively
  const { data: product, error: prodErr } = await supabase
    .from("upscycle_products")
    .select("*")
    .eq("id", product_id)
    .maybeSingle();

  if (prodErr || !product) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  if (product.status !== "available") {
    return NextResponse.json({ error: "This item is no longer available for purchase." }, { status: 409 });
  }

  if (product.seller_id === authData.user.id) {
    return NextResponse.json({ error: "You cannot purchase your own listing." }, { status: 400 });
  }

  const { data: rules } = await supabase
    .from("upscycle_commission_rules")
    .select("*")
    .eq("is_active", true);

  const resolved = resolveCommissionRule((rules || []) as CommissionRule[], product.category_id);
  const pricing = calculatePriceBreakdown(product.asking_price, resolved.rate, resolved.minimumFee, resolved.ruleId);

  const intent = await createPaymentIntent({
    orderNumber: `TMP-${String(idempotency_key).slice(0, 8)}`,
    amount: pricing.buyer_total,
    buyerEmail: authData.user.email || "",
    buyerName: (authData.user.user_metadata?.full_name as string) || "Buyer",
    idempotencyKey: idempotency_key,
  });

  // In sandbox mode, complete via atomic RPC immediately after intent creation
  if (!intent.liveMode) {
    const { data: saleRes, error: saleErr } = await supabase.rpc("upscycle_complete_sale", {
      p_product_id: product.id,
      p_buyer_id: authData.user.id,
      p_channel: "online",
      p_payment_method: "sandbox",
      p_amount_received: pricing.buyer_total,
      p_idempotency_key: idempotency_key,
      p_processed_by: authData.user.id,
      p_provider: "sandbox",
      p_provider_payment_id: intent.providerOrderId,
      p_notes: "Sandbox online checkout",
    });

    if (saleErr) {
      return NextResponse.json({ error: saleErr.message }, { status: 400 });
    }
    const result = saleRes as { ok: boolean; message?: string };
    if (!result?.ok) {
      return NextResponse.json(result, { status: 409 });
    }

    return NextResponse.json({ ...result, payment_intent: intent, sandbox: true }, { status: 201 });
  }

  return NextResponse.json({ payment_intent: intent, pricing, liveMode: true });
}
