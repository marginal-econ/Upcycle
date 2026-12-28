-- =============================================================================
-- UPCYCLE — MIGRATION 0012: "OTHER LEGAL ITEMS" CATEGORY & ONLINE-ONLY > ₹6,000
-- =============================================================================

-- 1. Add universal "Other Legal Items" category so sellers can list ANY legal product
insert into public.upscycle_categories
  (id, school_id, name, slug, description, icon_name, sort_order, default_commission_rate, is_active)
values
  ('10000000-0000-0000-0000-000000000014', '00000000-0000-0000-0000-000000000001', 'Other Legal Items', 'other', 'Any other legal, safe, school-appropriate item not listed above', 'Package', 13, 10.00, true)
on conflict (id) do update set
  name = excluded.name,
  slug = excluded.slug,
  description = excluded.description,
  icon_name = excluded.icon_name,
  sort_order = excluded.sort_order,
  default_commission_rate = excluded.default_commission_rate,
  is_active = true;

-- 2. Note: Online-only enforcement above ₹6,000 is enforced in both
--    /api/reservations (server-side) and ProductPurchasePanel (UI).
