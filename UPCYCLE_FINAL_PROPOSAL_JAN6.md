# UPCYCLE — Final School Implementation Proposal (Starting Jan 6, 2027)

**Submitted to:** The Principal, CS Academy  
**Submitted by:** Saikrish Karthikeyan, Founder & CEO  
**Live Platform:** `https://upcycle-live.marginal-econ.workers.dev`  
**Eligibility:** Students (**Grade 6 onwards**), Teachers & School Members  
**Tagline:** *Your stuff deserves a second chapter.*

---

## 1. Executive Summary

**UPCYCLE** is a verified, school-only second-hand marketplace built to help the CS Academy community buy and sell usable textbooks, calculators, stationery, uniforms, bags, sports gear, gadgets, novels, music items, games, and desk essentials safely on campus.

- **Zero class disruption:** All drop-offs, checks, payments, and pickups run **strictly during breaks** at the thrift store (`10:10–10:30 AM` snack break & `1:10–1:50 PM` lunch break, Mon–Fri).
- **School-only verification:** Members register with their exact School ID name and a valid **`INCSAI`** School ID (e.g., `INCSAI005609`). Physical ID cards are checked in store for every transaction.
- **Anonymous & safe:** Seller names, emails, and School IDs are **never shown publicly** or on tags.
- **Self-sustaining & transparent:** Sellers keep **100%** of their asking price. Buyers pay an **8%–10% platform fee** that covers operating supplies, appointed in-charge incentives, a **non-profit donation**, and a fair **founder operating/management share** for building, hosting, and running the platform.

---

## 2. Key Benefits for CS Academy

| Stakeholder | Benefits |
| --- | --- |
| **Students & Families** | Lower costs on textbooks, calculators, uniforms, and sports gear; earn 100% back on unused items; zero strangers or ghosting. |
| **Teachers & Staff** | Open access to buy and sell useful items safely within the school community. |
| **The School (CS Academy)** | Promotes sustainability (UN SDG 12), reduces campus waste, encourages practical student entrepreneurship, and channels part of proceeds to a non-profit cause. |
| **Safety & Discipline** | Zero class disruption, physical ID verification (`INCSAI`), prohibited-item blocking, and full digital audit logs of every transaction. |

---

## 3. How Implementation Works

### Location & Hours (Breaks Only — Mon to Fri)
- **Location:** Thrift Store — AS 1, IGCSE High School Block, Third Floor
- **Snack Break (quick drop-offs):** `10:10 AM – 10:30 AM`
- **Lunch Break (main desk — drop-offs, verification & pickups):** `1:10 PM – 1:50 PM`

### End-to-End 5-Step Flow
1. **Online Listing (`LST-*`):** Seller signs in, uploads real photos, selects from **12 categories (including Other Legal Items)**, describes flaws honestly, gives a 1–5 self-rating, confirms ownership, and receives a unique `LST-*` code.
2. **Physical Verification:** Seller brings the item and **physical `INCSAI` ID card** during break. Appointed in-charges complete a **6-point check** (identity, photos, description, wear, functionality, accessories) and add an **independent 1–5 UPCYCLE rating**.
3. **Tagging (Phased Rollout):**
   - **Phase 1 (Launch):** Manual written paper tag with **`INV-*` stock code** & **`LST-*` listing code** (`₹0` printer cost; **no seller name on tag**).
   - **Phase 2 (Scale):** Thermal label printer for scannable **QR code stickers** (`UPCYCLE:INV-*:LST-*`).
4. **Reservation, Payment & Pickup:**
   - **Items ≤ ₹6,000:** Buyer reserves online (**48-hour hold**, `RES-*` code), inspects in store during breaks with their **physical `INCSAI` ID**, and pays via **cash or UPI**.
   - **Items > ₹6,000:** **Online payment compulsory** (high-value safety rule).
   - **Online Payments (Razorpay):** Temporarily paused during initial break-desk launch; activates once live payment credentials are enabled.
5. **Digital POS & Reconciliation:** Every sale locks the item as `sold`, logs an immutable commission snapshot (`UPS-*` order #) visible only to authorised admins (`/admin/orders`), tracks cash in `/admin/cash-reconciliation`, and records seller payouts in `/admin/settlements`.

---

## 4. Full-Fledged Implementation Timeline (Starting Jan 6, 2027)

| Date / Phase | Milestone | Exact Actions |
| --- | --- | --- |
| **Jan 6 (Day 1 — Launch Approval & Setup)** | Go-ahead & Team | Receive principal approval; confirm thrift-store desk/locker access; appoint break-desk in-charges & assign scoped operator roles (`verification_operator`, `pos_operator`). |
| **Jan 7 (Day 2 — Awareness & Supply)** | Flyers & Outreach | Put up printed A4 flyers on noticeboards; send teacher WhatsApp message (with Grade 6+ notice); open seller listings to start collecting supply. |
| **Jan 8 – Jan 10 (Days 3–5 — First Intake)** | First 15–30 Items | Collect drop-offs during breaks, verify `INCSAI` IDs, run 6-point checks, attach manual `INV-*` / `LST-*` tags, and approve the first wave of live listings. |
| **Jan 11 (Week 2 — Marketplace Opens)** | Live Buying Starts | Announce verified items live to Grade 6+, teachers & staff; begin 48-hour in-person reservations & break-desk cash/UPI sales via `/admin/pos`. |
| **Jan 12 – Jan 25 (Weeks 2–3 — Pilot Operations)** | Daily Tracking | Run Mon–Fri break desk; daily cash reconciliation (`/admin/cash-reconciliation`); pay sellers 100% of asking price via `/admin/settlements`; collect feedback. |
| **Jan 26 – Feb 5 (Week 4 — 30-Day Review)** | Pilot Audit Report | Present 30-day report to principal: total listings, items sold, GMV, fee revenue, operating costs, **non-profit donation receipt**, and any dispute stats. |
| **Feb 2027 (Month 2 — Phase 2 Upgrades)** | Smooth Scaling | Activate **Razorpay** live online checkout (unlocking > ₹6,000 items & automated settlements); purchase **thermal QR label printer** from fee revenue; add custom domain + SMTP email. |
| **Mar 2027+ (Month 3+ — Peak Term & Growth)** | Full Scale | Run **end-of-term textbook & uniform swap drive** (2×–3× normal volume); evaluate expansion to nearby schools as Campus Chapters under central HQ oversight. |

---

## 5. How Fee Revenue & Profits Are Allocated (Transparent Split)

Sellers keep **100% of their asking price**. Buyers pay an **8%–10% platform fee** (8% on textbooks & novels, 10% on most other categories).

Each month’s **platform fee revenue** is allocated transparently as follows:

1. **Real Operating Costs First** — Paper tags, folders, flyers, stationery (and later: thermal QR printer, domain, hosting upgrades). All backed by receipts.
2. **Remaining Net Proceeds Split:**
   - **Founder Operating & Management Share (~60%–70% of net):** Retained by **Saikrish Karthikeyan** for building, securing, maintaining, hosting, and running the entire platform and daily operations.
   - **Appointed In-Charge Incentives (~15%–20% of net, optional if helpers operate the desk):** Paid only per verified sale completed — zero fixed salaries.
   - **Non-Profit Donation (~15%–20% of net):** Donated to a school-endorsed non-profit cause, with receipt shared in the monthly/term report.

*(Exact split percentages can be adjusted with the principal’s input during the 30-day pilot review.)*

---

## 6. Expected Revenue & Profit Projections (1,500–2,000 Students)

*Assuming ~10% average buyer fee and real pilot supplies of ₹500–₹800/month (hosting & database currently ₹0 on free tiers):*

| Scenario | Monthly Active Buyers | Avg Order | Monthly Sales (GMV) | Total Fee Revenue (10%) | Operating Supplies | Net Proceeds | **Founder Share (~65%)** | Helper Pool (~20%) | Non-Profit (~15%) | **Founder Yearly Est.** |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **Conservative (Month 1 Pilot)** | ~3% (45–60) | ₹600 | ₹27,000 – ₹36,000 | ₹2,700 – ₹3,600 | ₹500 | ₹2,200 – ₹3,100 | **₹1,430 – ₹2,015** | ₹440 – ₹620 | ₹330 – ₹465 | **₹17K – ₹24K/yr** |
| **Realistic (Steady Term)** | ~7% (105–140) | ₹750 | ₹78,750 – ₹1,05,000 | ₹7,875 – ₹10,500 | ₹600 | ₹7,275 – ₹9,900 | **₹4,730 – ₹6,435** | ₹1,455 – ₹1,980 | ₹1,090 – ₹1,485 | **₹57K – ₹77K/yr** |
| **Strong (Peak / Exam Term)** | ~12% (180–240) | ₹900 | ₹1,62,000 – ₹2,16,000 | ₹16,200 – ₹21,600 | ₹800 | ₹15,400 – ₹20,800 | **₹10,010 – ₹13,520** | ₹3,080 – ₹4,160 | ₹2,310 – ₹3,120 | **₹1.20L – ₹1.62L/yr** |

*Note: If the founder operates the desk solo (no helper pool), the unallocated helper share stays with the founder as compensation for break-desk labour. Once Razorpay goes live, payment gateway fees (~2% on online orders only) apply automatically.*

---

## 7. Real Operating Costs (Pilot → Scale)

| Item | Pilot (Jan 2027) | Phase 2 (Scaled) |
| --- | --- | --- |
| Cloudflare Workers Hosting | ₹0 (Free tier) | ~₹420/mo (`$5/mo`) |
| Supabase Database & Auth | ₹0 (Free tier) | ~₹2,100/mo (`$25/mo` Pro) |
| Paper tags, folders, flyers, stationery | ₹500–₹800/mo | ₹500–₹1,200/mo |
| Thermal QR Label Printer (one-time) | ₹0 (manual tags) | ~₹2,500–₹4,000 |
| Custom domain (optional) | ₹0 (`.workers.dev`) | ~₹800–₹1,200/yr |
| Payment gateway (Razorpay, when live) | ₹0 (paused) | ~2% per online order |

---

## 8. Safety, Security & Governance Summary

- **Mandatory `INCSAI` School ID check** at signup and physically in store for every transaction.
- **No public student directory**; seller identity blocked at database level (`401` for anonymous callers).
- **No personal data on paper tags or QR codes** (`UPCYCLE:INV-*:LST-*` only).
- **Scoped operator permissions** for appointed in-charges (no global export or payout access).
- **Prohibited-item filtering** + mandatory seller ownership declaration + 6-point inspection + dual separate ratings.
- **Continuity plan:** Standard cloud stack (Next.js, Supabase, Cloudflare, GitHub) allows clean handover to future appointed student teams or a faculty advisor upon graduation.

---

## 9. Principal Approval (30-Day Pilot)

We respectfully request approval to begin the **30-day UPCYCLE pilot starting January 6, 2027**, open to **Grade 6 onwards, teachers, and school members**, operating at the thrift store during **breaks only** with **appointed in-charges** and mandatory **`INCSAI` School ID verification**.

| | |
| --- | --- |
| **Approved by (Principal):** ___________________________ | **Date:** ____ / ____ / 2027 |
| **Faculty Advisor (optional):** ________________________ | **Founder:** Saikrish Karthikeyan |
