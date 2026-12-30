import assert from "node:assert/strict";
import test from "node:test";
import crypto from "node:crypto";

// Pure mirror tests of src/lib/pricing/commission.ts & src/lib/payments/adapter.ts
function roundMoney(v) {
  return Math.round((Number(v) + Number.EPSILON) * 100) / 100;
}

function calculatePriceBreakdown(asking, rate = 10, minFee = 0) {
  const safeAsking = roundMoney(Math.max(0, Number(asking) || 0));
  const safeRate = Math.max(0, Math.min(50, Number(rate) || 0));
  const safeMin = roundMoney(Math.max(0, Number(minFee) || 0));
  const raw = roundMoney((safeAsking * safeRate) / 100);
  const commission = roundMoney(Math.max(raw, safeAsking > 0 ? safeMin : 0));
  return {
    asking_price: safeAsking,
    commission_rate: safeRate,
    commission_amount: commission,
    buyer_total: roundMoney(safeAsking + commission),
    seller_receives: safeAsking,
  };
}

function verifyWebhookSignature(rawBody, signatureHeader, secret = "upscycle-sandbox-webhook-secret") {
  if (!signatureHeader) return false;
  const expected = crypto.createHmac("sha256", secret).update(rawBody, "utf8").digest("hex");
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(signatureHeader.trim(), "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

test("Commission Test F1: ₹500 at 10% yields ₹50 fee, ₹550 buyer total, ₹500 seller payable", () => {
  const res = calculatePriceBreakdown(500, 10);
  assert.equal(res.asking_price, 500);
  assert.equal(res.commission_amount, 50);
  assert.equal(res.buyer_total, 550);
  assert.equal(res.seller_receives, 500);
});

test("Commission Test F2: Changing rate to 12% yields ₹60 fee, ₹560 buyer total without mutating snapshot 1", () => {
  const tx1Snapshot = Object.freeze(calculatePriceBreakdown(500, 10));
  const tx2 = calculatePriceBreakdown(500, 12);
  assert.equal(tx1Snapshot.commission_rate, 10);
  assert.equal(tx1Snapshot.commission_amount, 50);
  assert.equal(tx2.commission_rate, 12);
  assert.equal(tx2.commission_amount, 60);
  assert.equal(tx2.buyer_total, 560);
  assert.equal(tx2.seller_receives, 500);
});

test("Commission minimum fee floor & floating-point precision", () => {
  const withMin = calculatePriceBreakdown(100, 8, 15);
  assert.equal(withMin.commission_amount, 15);
  assert.equal(withMin.buyer_total, 115);

  const decimal = calculatePriceBreakdown(199.99, 10);
  assert.equal(decimal.commission_amount, 20);
  assert.equal(decimal.buyer_total, 219.99);
});

test("Webhook HMAC-SHA256 verification accepts valid signature and rejects invalid/tampered", () => {
  const body = JSON.stringify({ event_id: "evt_123", event_type: "payment.captured", amount: 550 });
  const secret = "test-secret-xyz";
  const validSig = crypto.createHmac("sha256", secret).update(body, "utf8").digest("hex");

  assert.equal(verifyWebhookSignature(body, validSig, secret), true);
  assert.equal(verifyWebhookSignature(body + " ", validSig, secret), false);
  assert.equal(verifyWebhookSignature(body, "bad-signature", secret), false);
  assert.equal(verifyWebhookSignature(body, null, secret), false);
});

test("₹6,000 online-only payment rule allows <= ₹6,000 in-person and blocks > ₹6,000", () => {
  const isOnlineOnly = (buyerTotal) => buyerTotal > 6000;
  assert.equal(isOnlineOnly(calculatePriceBreakdown(5000, 10).buyer_total), false); // ₹5,500
  assert.equal(isOnlineOnly(6000), false); // exact boundary ₹6,000 allowed in-person
  assert.equal(isOnlineOnly(calculatePriceBreakdown(5500, 10).buyer_total), true); // ₹6,050 online only
  assert.equal(isOnlineOnly(calculatePriceBreakdown(10000, 10).buyer_total), true); // ₹11,000 online only
});

test("School ID validation requires INCSAI prefix followed by digits", () => {
  const valid = (id) => /^INCSAI\d{4,10}$/.test(String(id || "").trim().toUpperCase());
  assert.equal(valid("INCSAI005609"), true);
  assert.equal(valid("incsai005609"), true);
  assert.equal(valid("ABC123456"), false);
  assert.equal(valid("INCSAI"), false);
  assert.equal(valid(""), false);
});
