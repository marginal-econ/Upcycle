# UPCYCLE — Final Proposal for Principal Approval

**Platform:** `https://upcycle-2-0.marginal-econ.workers.dev`  
**Eligibility:** CS Academy Community — **Students (Grade 6 onwards), Teachers & School Members**  
**Tagline:** *Your stuff deserves a second chapter.*  
**Social Impact:** A portion of net platform proceeds supports a **non-profit** cause.

---

## 1. Executive Summary

**UPCYCLE** is a safe, verified second-hand campus marketplace created for CS Academy. Instead of letting usable textbooks, calculators, stationery, uniforms, bags, sports gear, gadgets, novels, music gear, games, and desk items go to waste, community members can list them online and buy or sell safely on campus.

- **Zero class disruption:** All drop-offs, checks, payments, and collections happen **strictly during breaks** at the thrift store.
- **Physically verified:** Appointed in-charges inspect every item before it is allowed to go live.
- **Anonymous & safe:** Seller names, emails, and phone numbers are **never shown publicly** or on tags — protecting privacy and preventing bypassing.
- **Fair model:** Sellers keep **100%** of their asking price. Buyers pay a transparent **8%–10% platform fee** (8% on textbooks & novels, 10% on most other categories).

---

## 2. Operating Location & Hours

- **Location:** Thrift Store — AS 1, IGCSE High School Block, Third Floor
- **Days:** Monday to Friday (**breaks only — no class time used**)
  - **Snack Break (quick drop-offs):** `10:10 AM – 10:30 AM`
  - **Lunch Break (main desk — drop-offs, verification & pickups):** `1:10 PM – 1:50 PM`

---

## 3. How the Platform Works (End-to-End)

### Step 1: Online Listing (`LST-*`)
- Seller signs in at `/seller/listings/new`, uploads real photos, selects a category (**12 categories including Other Legal Items**), writes a clear description, discloses any flaws, enters an honest **1–5 self-rating**, and sets their asking price.
- The live calculator shows the exact buyer total (asking price + platform fee).
- Seller confirms an **ownership declaration** and receives a unique listing code (e.g., **`LST-8F2K9A`**).

### Step 2: Break-Time Hand-Off & Physical Verification
- Seller drops the item off at the **thrift store during breaks** and quotes their **`LST-*`** code.
- **Appointed in-charges** complete a **6-point check** on `/admin/verification`:
  1. Item is physically present and matches the listing
  2. Photos match this exact item
  3. Description is accurate
  4. Wear, scratches, and flaws are inspected
  5. Functionality works (or nothing to test)
  6. All listed accessories are included
- The in-charge records an **independent 1–5 UPCYCLE rating** (shown *separately* from the seller's rating).
- Approved items go **live** immediately with a unique stock ID (e.g., **`INV-4C91A2B7`**). Rejected or held items are returned during the next break with a clear reason.

### Step 3: Tagging Plan (Phased)
- **Phase 1 — Launch (Now, ₹0 printer cost):** Appointed in-charges write the **`INV-*` stock code** and **`LST-*` listing code** clearly on a **manual paper tag** attached to the item. **No seller name is ever written on the tag.**
- **Phase 2 — Scale (Later):** Purchase a compact **thermal label printer** to print scannable **QR code stickers** (`UPCYCLE:INV-*:LST-*`) directly from `/admin/inventory` for instant scanning.

### Step 4: Reservation, Payment & Pickup
- **Items ≤ ₹6,000:** Buyer taps **Reserve and pay in person** (exclusive **48-hour hold**) and receives a **`RES-*`** code. Row-level database locks prevent double-reservation and double-selling. Buyer inspects the item at the thrift store during breaks and pays via **cash or UPI**.
- **Items > ₹6,000:** **Online payment is compulsory** *(high-value safety rule — no large cash carried on campus)*.
- **Online Payments (Razorpay):** Temporarily marked **under maintenance** for launch while in-person break sales begin. Once live credentials are activated, online payments settle centrally.

### Step 5: Digital POS, Reconciliation & Payouts
- Appointed in-charges record every sale in `/admin/pos` (Cash / UPI / Card), automatically calculating change and locking the item as **`sold`**.
- Every transaction stores an **immutable commission snapshot** (order #, buyer, seller, listing, fee %, fee amount, net payable) visible **only to authorised admins** (`/admin/orders`).
- Daily cash is tracked in `/admin/cash-reconciliation`; sellers receive **100% of their asking price** via `/admin/settlements`.

---

## 4. Roles, Account Ownership & Safety

- **Founder / Super Admin (Central HQ):** Controls the website, database (Supabase), hosting (Cloudflare), GitHub code, global reports, pricing rules, and payouts.
- **Appointed In-Charges (Break-Desk Operators):** Scoped access strictly to verify items (`/admin/verification`), attach tags, and record sales (`/admin/pos`) — **no access to global exports or payout accounts**.
- **Privacy Protection:** No public student directory; `seller_id` is blocked at the database level (`401` for anonymous callers) and stripped from all public APIs/pages.
- **Prohibited Items:** Unsafe or banned items are automatically blocked or flagged during listing.
- **Minor Safety:** Signup supports minor status and optional parent/guardian email.

---

## 5. Estimated Revenue & Profit (1,500–2,000 Students)

*Based on ~10% average buyer fee and ~₹300–₹800/mo in pilot supplies (hosting & database start at ₹0 on free tiers):*

| Scenario | Monthly Buyers | Avg Order | Monthly Sales (GMV) | Fee Revenue (10%) | **Est. Net Profit / Month** *(after supplies & 20% helper cut)* | **Est. Yearly Profit** |
| --- | --- | --- | --- | --- | --- | --- |
| **Conservative (Early Pilot)** | ~3% (45–60) | ₹600 | ₹27,000 – ₹36,000 | ₹2,700 – ₹3,600 | **₹1,760 – ₹2,380** | **₹21K – ₹29K/yr** |
| **Realistic (Steady)** | ~7% (105–140) | ₹750 | ₹78,750 – ₹1,05,000 | ₹7,875 – ₹10,500 | **₹5,700 – ₹7,800** | **₹68K – ₹94K/yr** |
| **Strong (Peak / Exam Term)** | ~12% (180–240) | ₹900 | ₹1,62,000 – ₹2,16,000 | ₹16,200 – ₹21,600 | **₹12,160 – ₹16,480** | **₹1.46L – ₹1.98L/yr** |

*(Running solo without a 20% helper cut increases net profit accordingly. A portion of net proceeds — e.g., **10%–20%** — goes directly to a school-endorsed **non-profit**.)*

---

## 6. Transparent Operating Costs

| Expense | Pilot (Now) | Scaled (Later) |
| --- | --- | --- |
| Hosting (Cloudflare Workers) | ₹0 (Free tier) | ~₹420/mo (`$5/mo`) |
| Database & Auth (Supabase) | ₹0 (Free tier) | ~₹2,100/mo (`$25/mo` Pro) |
| Tags, folders, flyers, stationery | ~₹300–₹800/mo | ~₹500–₹1,200/mo |
| Thermal QR Label Printer (Phase 2) | ₹0 (manual tags now) | ~₹2,500–₹4,000 one-time |
| Custom domain (optional) | ₹0 (`.workers.dev`) | ~₹800–₹1,200/yr |
| Payment gateway (Razorpay, when live) | ₹0 (paused) | ~2% per online order |

---

## 7. Frequently Asked Questions (FAQ)

- **Will it disturb classes?** No — all hand-offs and pickups happen strictly during **snack and lunch breaks** at the thrift store.
- **Is it safe for Grade 6 students?** Yes — no student emails, phone numbers, or seller names are ever shown publicly, and guardian email is supported at signup.
- **What if an item is broken or misrepresented?** Every seller declares ownership, every item passes a 6-point physical check, and buyers inspect the item and see both seller & UPCYCLE ratings.
- **Why can’t students bypass the platform?** Seller identities are never revealed on the site or on written tags.
- **How are tags done without a printer?** Phase 1 uses neatly written paper tags with `INV-*` / `LST-*` codes (₹0 extra cost); Phase 2 upgrades to printed QR stickers.
- **How is money tracked?** Every sale creates a digital receipt, commission snapshot, and cash reconciliation entry in the admin dashboard.
- **What if an item doesn’t sell?** Sellers collect it back during break hours or remove/update the listing anytime.
- **Who chooses the non-profit?** We welcome the school’s guidance to endorse or recommend the beneficiary non-profit.
- **What happens after graduation?** Built on standard cloud tools (Next.js, Supabase, Cloudflare, GitHub) with role-based access for seamless handover to future appointed student teams or a faculty advisor.

---

## 8. Proposal Request

Permission to run a **30-day pilot** at CS Academy open to **Grade 6 onwards, teachers, and school members**, operating out of the thrift store during **breaks only** with **appointed in-charges**, and sharing the launch flyer on noticeboards and class groups.
