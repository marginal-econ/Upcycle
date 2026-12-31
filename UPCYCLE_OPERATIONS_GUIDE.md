# UPCYCLE — Final Implementation Plan & Principal Proposal

**Live Platform:** `https://upcycle-2-0.marginal-econ.workers.dev`  
**Eligibility:** CS Academy Community — **Students (Grade 6 onwards), Teachers & School Members**  
**Tagline:** *Your stuff deserves a second chapter.*  
**Social Impact:** A portion of net platform proceeds supports a **non-profit** cause.

---

## 1. Executive Summary

**UPCYCLE** is a safe, verified, school-only second-hand marketplace built for CS Academy. Instead of letting usable textbooks, calculators, stationery, uniforms, bags, sports gear, gadgets, novels, music gear, games, and desk items go to waste, community members can list them online and buy or sell safely on campus.

- **School-only identity verification:** Every member registers with their exact School ID name and a valid **`INCSAI`** ID number (e.g., `INCSAI005609`). Physical ID cards are checked in store for every transaction.
- **Zero class disruption:** All drop-offs, checks, payments, and collections happen **strictly during breaks** at the thrift store.
- **Physically verified:** Appointed in-charges inspect every item with a 6-point check before it goes live.
- **Anonymous & anti-bypass:** Seller names, emails, and School IDs are **never shown publicly** or on tags — protecting privacy and keeping transactions inside the safe, verified system.
- **Fair pricing:** Sellers keep **100%** of their asking price. Buyers pay a transparent **8%–10% platform fee** (8% on textbooks & novels, 10% on most other categories).

---

## 2. Operating Location & Hours

- **Location:** Thrift Store — AS 1, IGCSE High School Block, Third Floor
- **Days:** Monday to Friday (**breaks only — zero class time used**)
  - **Snack Break:** `10:10 AM – 10:30 AM`
  - **Lunch Break:** `1:10 PM – 1:50 PM`

---

## 3. Member Verification & Privacy Policy

1. **Mandatory Registration Fields:**
   - Email address
   - Exact **Full Name** matching the CS Academy School ID card
   - Valid **School / Student ID** starting with **`INCSAI`** followed by digits (e.g., **`INCSAI005609`**)
   - Optional parent/guardian email for minor students
2. **Physical In-Store ID Check:**
   - Every member must present their **physical CS Academy ID card** during every drop-off, pickup, reservation, payment, and seller payout.
   - Appointed in-charges match the physical card against the private name & `INCSAI` number displayed inside `/admin/orders` and `/admin/settlements`.
3. **Strict Privacy Protection:**
   - **No public student directory:** Student names, emails, phone numbers, and `INCSAI` IDs are **never** visible to buyers, other sellers, or the public.
   - **Database-level security:** Supabase Row Level Security (RLS) restricts profile data to the owner and authorised staff only; anonymous API queries for `seller_id` are blocked (`401`).

---

## 4. End-to-End Platform Process (5 Steps)

### Step 1: Online Listing (`LST-*`)
- Seller signs in at `/seller/listings/new`, uploads **real photos**, selects a category (**12 locker-friendly categories including Other Legal Items** — cycles excluded), writes a clear description, discloses any flaws, enters an honest **1–5 self-rating**, and sets their asking price.
- The live calculator shows the exact buyer total (asking price + platform fee).
- Seller signs an **ownership declaration** and receives a unique listing code (e.g., **`LST-8F2K9A`**).
- Prohibited/unsafe items are automatically blocked or flagged.

### Step 2: Break-Time Hand-Off & 6-Point Physical Verification
- Seller brings the item to the **thrift store during breaks** with their **`LST-*`** code and **physical `INCSAI` ID card**.
- **Appointed in-charges** open `/admin/verification` and verify all **6 mandatory points**:
  1. Item is physically present and matches the listing
  2. Real photos show this exact item
  3. Description is accurate
  4. Wear, scratches, and flaws are inspected
  5. Functionality works (or nothing to test)
  6. All listed accessories are included
- The in-charge assigns an **independent 1–5 UPCYCLE rating** (shown *separately* from the seller's rating). The system automatically records agreement: **`agree`**, **`adjusted`** (1-star gap), or **`disagree`** (2+ star gap).
- Approved items go **live** immediately. Rejected/held items are returned to the verified seller on the next break with a clear reason.

### Step 3: Code & QR Tagging Policy (Phased Rollout)

**Auto-Generated Unique Reference Codes:**

| Code | Format | When Generated | Purpose |
| --- | --- | --- | --- |
| **Listing Code** | `LST-XXXXXX` | On listing submission | Identifies the pending item at drop-off. |
| **Stock / Inventory Code** | `INV-XXXXXXXX` | On in-charge approval | Permanent tag ID on the physical item (kept even if re-checked). |
| **Reservation Code** | `RES-XXXXXXXX` | On buyer hold (48 hrs) | Matches buyer to their reserved item at pickup. |
| **Order Number** | `UPS-YYYYMMDD-XXXXXX` | On completed sale | Permanent receipt linked to commission snapshot & payout. |

**QR Code Payload Format:**
```
UPCYCLE:<INV-CODE>:<LST-CODE>
Example: UPCYCLE:INV-4C91A2B7:LST-8F2K9A
```
- **Zero personal data inside QR or tag:** No seller name, email, phone, or `INCSAI` ID is ever encoded or written on the tag.
- **Phase 1 — Launch (Now, ₹0 printer cost):** Appointed in-charges write the **`INV-*`** and **`LST-*`** codes manually on a paper tag attached to the item.
- **Phase 2 — Scale (Later):** Add a compact **thermal label printer** to print scannable QR stickers directly from `/admin/inventory` for fast break-time scanning.

### Step 4: Reservation, Payment & Pickup
- **Items ≤ ₹6,000:** Buyer taps **Reserve and pay in person** (exclusive **48-hour hold**) and receives a **`RES-*`** code. Database row locks prevent double-reservation and double-selling. Buyer visits the thrift store during breaks, shows their **`RES-*` code + physical `INCSAI` ID card**, inspects the item, and pays by **cash or UPI**.
- **Items > ₹6,000:** **Online payment is compulsory** *(high-value safety rule — no large cash carried on campus)*.
- **Online Payments (Razorpay):** Temporarily shown as **under maintenance** during initial break-desk launch. Once Razorpay live credentials are activated, online payments settle centrally.

### Step 5: Digital POS, Reconciliation & Payouts
- Appointed in-charges record every sale in `/admin/pos` (Cash / UPI / Card), automatically calculating change and locking the item as **`sold`**.
- Every order records an **immutable commission snapshot** (order #, buyer name/ID, seller name/ID, item, fee %, fee amount, net payable) visible **only to authorised admins** (`/admin/orders`).
- Daily cash is tracked in `/admin/cash-reconciliation`; sellers receive **100% of their asking price** via `/admin/settlements` (verified against their physical `INCSAI` ID card).

---

## 5. Roles, Governance & Long-Term Handover

| Role | Access Level |
| --- | --- |
| **Founder / Super Admin (Central HQ)** | Full control over website, database (Supabase), hosting (Cloudflare), GitHub code, global orders, commissions, settlements, audit logs, and platform settings. |
| **Appointed In-Charges (Break-Desk Operators)** | Scoped access strictly to verify items (`/admin/verification`), attach tags, and record break-desk sales (`/admin/pos`) — **no access to global exports or payout accounts**. |
| **Members (Grade 6+, Teachers & Staff)** | Register with `INCSAI` ID, list items, reserve/buy, view only their own orders/earnings. |

**Continuity:** Built on standard cloud tools (Next.js, Supabase, Cloudflare Workers, GitHub) with role-based access so the platform can be cleanly handed over to future appointed student teams or a faculty advisor upon graduation.

---

## 6. Estimated Revenue & Profit (1,500–2,000 Students)

*Based on ~10% average buyer fee and ~₹300–₹800/mo in pilot supplies (hosting & database start at ₹0 on free tiers):*

| Scenario | Monthly Buyers | Avg Order | Monthly Sales (GMV) | Fee Revenue (10%) | **Est. Net Profit / Month** *(after supplies & 20% helper cut)* | **Est. Yearly Profit** |
| --- | --- | --- | --- | --- | --- | --- |
| **Conservative (Early Pilot)** | ~3% (45–60) | ₹600 | ₹27,000 – ₹36,000 | ₹2,700 – ₹3,600 | **₹1,760 – ₹2,380** | **₹21K – ₹29K/yr** |
| **Realistic (Steady)** | ~7% (105–140) | ₹750 | ₹78,750 – ₹1,05,000 | ₹7,875 – ₹10,500 | **₹5,700 – ₹7,800** | **₹68K – ₹94K/yr** |
| **Strong (Peak / Exam Term)** | ~12% (180–240) | ₹900 | ₹1,62,000 – ₹2,16,000 | ₹16,200 – ₹21,600 | **₹12,160 – ₹16,480** | **₹1.46L – ₹1.98L/yr** |

*(Running solo without a 20% helper cut increases net profit accordingly. A portion of net proceeds — e.g., **10%–20%** — is donated to a school-endorsed **non-profit**.)*

---

## 7. Transparent Operating Costs

| Expense | Pilot (Now) | Scaled (Later) |
| --- | --- | --- |
| Hosting (Cloudflare Workers) | ₹0 (Free tier) | ~₹420/mo (`$5/mo`) |
| Database & Auth (Supabase) | ₹0 (Free tier) | ~₹2,100/mo (`$25/mo` Pro) |
| Paper tags, folders, flyers, stationery | ~₹300–₹800/mo | ~₹500–₹1,200/mo |
| Thermal QR Label Printer (Phase 2, optional) | ₹0 (manual tags now) | ~₹2,500–₹4,000 one-time |
| Custom domain (optional) | ₹0 (`.workers.dev`) | ~₹800–₹1,200/yr |
| Payment gateway (Razorpay, when live) | ₹0 (paused) | ~2% per online order |

---

## 8. Launch Timeline & Implementation Checklist

1. **Principal Approval:** Approve 30-day pilot for **Grade 6+, teachers & school staff**, break-only desk hours, and noticeboard/WhatsApp flyer distribution.
2. **Appoint In-Charges:** Assign break-desk operators (scoped operator access only) to handle intake, 6-point verification, written tagging, and POS handover.
3. **Collect Initial Supply:** Share flyer & teacher WhatsApp message to collect the first 15–30 real student listings before pushing buyers heavily.
4. **Go Live (Break-Desk Pilot):** Open in-person reservations & cash/UPI sales (≤ ₹6,000) with mandatory `INCSAI` ID check and end-of-day cash reconciliation.
5. **Phase 2 Upgrades (After Proven Volume):**
   - Activate **Razorpay** live online payments (unlocking > ₹6,000 items & automated digital settlement).
   - Add a **thermal label printer** for scannable QR stickers.
   - Optionally expand to nearby schools as **Campus Chapters** using revenue-share (no equity given away).

---

## 9. Principal & Parent FAQ

- **Will this disturb classes?** No — strictly during snack (`10:10–10:30 AM`) and lunch (`1:10–1:50 PM`) breaks at the thrift store.
- **How do you confirm only CS Academy members use it?** Mandatory `INCSAI` School ID + exact ID name at signup, plus physical ID card check at the thrift store for every transaction.
- **Is it safe for Grade 6 students?** Yes — zero public contact details, minor status + optional guardian email at signup, and prohibited-item filtering.
- **What if an item is broken or misrepresented?** Sellers sign an ownership declaration, in-charges perform a 6-point check, and buyers inspect the item and see both seller & UPCYCLE ratings.
- **Why can’t students bypass the platform?** Seller names and `INCSAI` IDs are never shown publicly or on tags.
- **How are tags handled without a printer?** Phase 1 uses manual written paper tags (`INV-*` / `LST-*`, ₹0 extra cost); Phase 2 upgrades to printed QR stickers.
- **How is money tracked?** Every sale creates a digital order, immutable commission snapshot, and cash reconciliation entry in `/admin`.
- **Who chooses the non-profit?** We welcome the school’s guidance to endorse or select the beneficiary non-profit.
- **What if an item doesn’t sell?** Sellers collect it back during break hours (showing their physical `INCSAI` ID) or remove/update the listing anytime.

---

## 10. Proposal Request

Permission to run a **30-day pilot** of **UPCYCLE** at CS Academy open to **Grade 6 onwards, teachers, and school members**, operating at the thrift store during **breaks only** with **appointed in-charges** and mandatory **`INCSAI` School ID verification**, and to share the launch flyer on noticeboards and class groups.
