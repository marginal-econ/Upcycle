# UPCYCLE — Final Operations Guide & Principal Briefing Template

**Platform:** `https://upcycle.marginal-econ.workers.dev`  
**Audience:** CS Academy Community — **Students (Grade 6 onwards), Teachers & School Members**  
**Tagline:** *Your stuff deserves a second chapter.*  
**Social Impact:** A portion of net proceeds supports a **non-profit** cause.

---

## 1. Overview (30-Second Summary)

**UPCYCLE** is a safe, verified second-hand campus marketplace designed to reduce waste and make school essentials more affordable. Members can list and buy **any legal, school-appropriate item** — textbooks, calculators, stationery, uniforms, bags, sports gear, gadgets, novels, music gear, games, desk items, and more.

- **Zero class disruption:** All drop-offs, checks, payments, and collections happen **strictly during breaks** (organised by grade).
- **Physically verified:** Appointed in-charges inspect every item before it goes live.
- **Anonymous sellers:** Seller names and contact details are **never shown publicly** or on tags, preventing bypassing and protecting student privacy.
- **Fair pricing:** Sellers receive **100%** of their asking price. Buyers pay a transparent **8%–10% platform fee** (8% on textbooks & novels, 10% on most other categories).

---

## 2. Operating Hours & Grade-Wise Schedule

**Location:** Thrift Store — AS 1, IGCSE High School Block, Third Floor  
**Hours (Mon–Fri — Breaks Only):**
- **Snack Break (optional quick drop-offs):** `10:10 AM – 10:30 AM`
- **Lunch Break (main desk — drop-offs, checks & pickups):** `1:10 PM – 1:50 PM`

**Suggested Grade-Wise Rotation (prevents crowding):**

| Day | Primary Group |
| --- | --- |
| **Monday** | Grades 6 & 7 |
| **Tuesday** | Grades 8 & 9 |
| **Wednesday** | Grade 10 |
| **Thursday** | Grades 11 & 12 |
| **Friday** | Teachers, Staff & Catch-up Pickups |

---

## 3. End-to-End Process (Step by Step)

### Step 1: Seller Lists Item Online
1. Seller creates an account and signs in at `/seller/listings/new`.
2. Uploads **real photos**, enters title, category (**12 categories including Other Legal Items**), description, condition, defects, accessories, and honest **1–5 self-rating**.
3. Enters asking price — live calculator shows exact buyer total (asking price + fee).
4. Confirms **ownership declaration** and **drop-off commitment**.
5. Receives a unique listing reference code (e.g., **`LST-8F2K9A`**).

### Step 2: Physical Drop-Off & Verification (Appointed In-Charges)
1. Seller brings the item to the **thrift store during their break slot** and gives the **`LST-*`** code.
2. An **appointed in-charge** opens `/admin/verification` and completes the **6-point checklist**:
   - Item is present and matches the listing
   - Photos show this exact item
   - Description is accurate
   - Condition and wear checked
   - Functionality tested (or nothing to test)
   - Listed accessories included
3. In-charge assigns an **independent 1–5 UPCYCLE rating** (displayed *separately* from the seller's rating).
4. If approved, the item goes **live** immediately and receives a unique stock ID (e.g., **`INV-4C91A2B7`**). If rejected/held, the seller is notified why and collects it on the next break.

### Step 3: Item Tagging (Phased Rollout)
- **Phase 1 — Launch (Now, ₹0 Printer Cost):**  
  Appointed in-charges write the **`INV-*` stock code** and **`LST-*` listing code** clearly on a **paper/string tag** and attach it to the item (or its bag/envelope). **No seller name is written on the tag.**
- **Phase 2 — Scale (Later, Once Volume Grows):**  
  Add a compact **thermal label printer** to print scannable **QR code stickers** (`UPCYCLE:INV-*:LST-*`) directly from `/admin/inventory` for instant phone-camera lookup.

### Step 4: Buying & Pickup
- **Items ≤ ₹6,000:** Buyer taps **Reserve and pay in person** (48-hour exclusive hold) and receives a **`RES-*`** code.
  - Database row locks prevent double-reservation and double-selling.
  - Buyer visits the thrift store during their break slot, inspects the item, pays via **cash or UPI**, and receives it.
- **Items > ₹6,000:** **Online payment is compulsory** *(high-value safety rule)*.
- **Online Payments Status (Razorpay):** Currently **paused / under maintenance** while in-person break sales launch. Once Razorpay live credentials are activated, online checkout will settle directly into the centralized account.

### Step 5: Digital POS, Reconciliation & Seller Payout
1. In-charge opens `/admin/pos`, records the sale (Cash / UPI / Card), and confirms change calculation.
2. Item status locks automatically to **`sold`**.
3. Every sale is recorded with an **immutable commission snapshot** (order #, buyer, seller, listing, fee %, fee amount, net payable) visible **only to authorised admins** (`/admin/orders`).
4. Daily cash is reconciled in `/admin/cash-reconciliation`.
5. Sellers receive **100% of their asking price**; payouts are tracked in `/admin/settlements`.

---

## 4. Roles, Accounts & Privacy Controls

| Role | Access Level |
| --- | --- |
| **Founder / Super Admin (HQ)** | Full access to `/admin`, all schools, orders, commissions, settlements, audit logs, and platform settings. |
| **Appointed In-Charges (Operators)** | Scoped access to verify items (`/admin/verification`), tag inventory, and record break-desk sales (`/admin/pos`). **No access to global exports or payout accounts.** |
| **Sellers (Grade 6+, Teachers, Staff)** | List items, track own listings & earnings only. |
| **Buyers (Grade 6+, Teachers, Staff)** | Browse, search, reserve (≤ ₹6,000), view own purchases only. |

**Privacy & Anti-Bypass Safeguards:**
- **No public student directory:** Emails, phone numbers, and member lists are never exposed.
- **Seller anonymity:** `seller_id` is blocked at the database level (`401` for anonymous callers) and stripped from all public API responses and pages.
- **Prohibited-item filtering:** Unsafe/banned items are blocked or flagged automatically during listing.

---

## 5. Transparent Operating Budget (Pilot → Scale)

| Item | Launch / Pilot (Now) | Scaled (Paid Upgrades) |
| --- | --- | --- |
| Hosting (Cloudflare Workers) | ₹0 (Free tier) | ~₹420/mo (`$5/mo`) |
| Database & Auth (Supabase) | ₹0 (Free tier) | ~₹2,100/mo (`$25/mo` Pro) |
| Tags, stickers, folders, noticeboard flyers | ~₹300–₹800/mo | ~₹500–₹1,200/mo |
| Thermal QR Label Printer (Phase 2, optional) | ₹0 (manual tags for now) | ~₹2,500–₹4,000 one-time |
| Custom domain (optional) | ₹0 (`.workers.dev`) | ~₹800–₹1,200/yr |
| Payment gateway (Razorpay, once live) | ₹0 (paused) | ~2% per online order |

*Self-sustaining model:* The **8%–10% buyer fee** funds physical supplies, small incentives for appointed break-desk in-charges, future printer/infra upgrades, and **non-profit contributions**.

---

## 6. Common Questions & Answers (Principal & Parent FAQ)

**1. Will this disturb classes or cause hallway crowding?**  
No. All hand-offs happen **strictly during breaks** (primarily lunch `1:10–1:50 PM`), rotated **by grade**, and run by appointed in-charges.

**2. Is it safe for Grade 6 students?**  
Yes. Signup supports minor status and optional parent/guardian email. No personal phone numbers, emails, or student directories are ever public.

**3. What if someone tries to sell something broken, fake, or not theirs?**  
Sellers sign an ownership declaration before listing, every item passes a 6-point physical check by appointed in-charges, and buyers inspect the item **and** see both the seller's rating and UPCYCLE's independent rating.

**4. Why can't students just deal directly with each other?**  
Seller names are never shown on the site or on written tags. All hand-offs go through the thrift store so quality, safety, and payment protection stay guaranteed.

**5. How are tags handled without buying a printer right away?**  
At launch, appointed in-charges write the unique **`INV-*` / `LST-*` codes** neatly on paper tags (₹0 extra cost). Once sales volume grows, we upgrade to a thermal printer for scannable **QR code stickers**.

**6. How does money stay transparent?**  
Every sale creates a permanent digital order record in `/admin/orders` and cash ledger in `/admin/cash-reconciliation` showing the exact item price, buyer fee, and seller payable. Online orders above ₹6,000 require Razorpay once live (no large cash carried on campus).

**7. What if an item doesn't sell?**  
Sellers can pick up unsold items during their break slot or adjust/remove their listing anytime.

**8. Who receives the non-profit share?**  
A portion of net platform fee revenue (after real operating supplies) is donated to an approved non-profit — the school can help select or endorse the beneficiary organisation.

**9. What happens when the founder graduates?**  
The entire system uses standard cloud infrastructure (Next.js, Supabase, Cloudflare, GitHub) and role-based permissions, so ownership can be cleanly handed over to a faculty advisor or next year's appointed student team.
