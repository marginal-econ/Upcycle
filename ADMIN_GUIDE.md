# UPSCYCLE Admin & Thrift-Room Operating Guide

## Daily Workflow

1. **Intake & Verification (`/admin/verification`)**
   - Receive deposited items matching the seller's Listing Code (`LST-*`).
   - Check the item in person, tick the checklist, and give it your own 1–5 rating and condition. Buyers see both ratings.
   - Requires `supabase/migrations/0008_in_person_ratings.sql`. You can't rate your own items.
   - Hold or Reject sends the seller your note. Already-checked items can be re-rated from the Checked tab.
   - Approving automatically generates a unique `INV-*` code, QR tag, and publishes the listing.

2. **Inventory & QR Labels (`/admin/inventory`)**
   - View all tagged items and their storage bays (`Room A / Shelf 01`, etc.).

3. **Physical POS (`/admin/pos`)**
   - Search by title, listing code, or reservation code.
   - Record `Cash`, `UPI POS`, or `Card POS`. Change due is calculated automatically for cash.
   - Each sale atomically locks inventory to prevent double sales.

4. **Daily Cash Reconciliation (`/admin/cash-reconciliation`)**
   - Confirm opening balance, auto-summed cash sales/refunds, deposits out, and actual counted drawer cash.
   - Any variance is flagged for audit review.

5. **Commission Engine (`/admin/commissions`)**
   - Update global or category rates anytime. Historical orders preserve their exact commission snapshot.

6. **Dynamic Categories (`/admin/categories`) & Prohibited Rules (`/admin/prohibited`)**
   - Add new product categories and moderation keywords directly without developer intervention.
