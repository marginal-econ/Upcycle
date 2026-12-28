-- =============================================================================
-- UPCYCLE — MIGRATION 0010: SUPPLIER / SELLER ANONYMITY HARDENING
-- Run once in Supabase Dashboard → SQL Editor for project ddxuxndirhdtpeoyudfj.
-- Ensures anonymous callers querying PostgREST directly with the public anon key
-- can NEVER read seller_id, assessor_id, or internal moderation fields.
-- (upscycle_profiles RLS already blocks all public reads of names/emails.)
-- =============================================================================

-- 1. Restrict anon SELECT on upscycle_products to explicit public columns only
revoke select on public.upscycle_products from anon;
grant select (
  id,
  school_id,
  category_id,
  subcategory_id,
  listing_code,
  title,
  slug,
  brand,
  model,
  description,
  condition_declared,
  seller_quality_rating,
  verifier_quality_rating,
  verifier_rating_agreement,
  defects_disclosure,
  defect_notes,
  accessories_included,
  asking_price,
  display_price,
  verification_status,
  status,
  is_featured,
  is_unique_find,
  published_at,
  view_count,
  created_at,
  updated_at
) on public.upscycle_products to anon;

-- 2. Restrict anon SELECT on upscycle_product_condition_assessments (exclude assessor_id)
revoke select on public.upscycle_product_condition_assessments from anon;
grant select (
  id,
  product_id,
  assessor_type,
  rating,
  condition_label,
  agreement_with_seller,
  defects,
  notes,
  created_at
) on public.upscycle_product_condition_assessments to anon;

-- 3. Update founder info in platform_settings if present (idempotent)
update public.upscycle_platform_settings
set setting_value = jsonb_set(
  coalesce(setting_value, '{}'::jsonb),
  '{founder}',
  '"Saikrish Karthikeyan (Sole Founder & CEO)"'
)
where setting_key = 'platform_info';
