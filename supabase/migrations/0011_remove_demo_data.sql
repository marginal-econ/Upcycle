-- =============================================================================
-- UPCYCLE — MIGRATION 0011: REMOVE ALL SEEDED / DEMO DATA
-- Run once in Supabase Dashboard → SQL Editor for project ddxuxndirhdtpeoyudfj.
-- Deletes ONLY demo listings (is_demo = true or listing_code like 'LST-DEMO-%')
-- and any demo orders/reservations/cash rows linked to them.
-- Preserves ALL production config: schools, roles, categories, attributes,
-- commission rules, prohibited keywords, and platform settings.
-- =============================================================================

begin;

-- Remove demo order items & orders
delete from public.upscycle_order_items
where product_id in (
  select id from public.upscycle_products
  where is_demo = true or listing_code like 'LST-DEMO-%'
);

delete from public.upscycle_orders
where is_demo = true;

-- Remove demo reservations
delete from public.upscycle_reservations
where product_id in (
  select id from public.upscycle_products
  where is_demo = true or listing_code like 'LST-DEMO-%'
);

-- Remove demo inventory items (cascades movements)
delete from public.upscycle_inventory_items
where product_id in (
  select id from public.upscycle_products
  where is_demo = true or listing_code like 'LST-DEMO-%'
);

-- Remove demo products (cascades images, attributes, assessments, inspections, reports)
delete from public.upscycle_products
where is_demo = true or listing_code like 'LST-DEMO-%';

commit;
