-- =============================================================================
-- UPCYCLE — MIGRATION 0008: IN-PERSON RATINGS
-- Run in Supabase Dashboard → SQL Editor (after 0007). Safe to run more than once.
--
-- 1. upscycle_record_inspection(): saves the team's rating, checklist, notes and
--    stock record in one transaction, so a rating is never half-saved.
-- 2. Guards: sellers can only suggest a rating. They can't write the verified
--    one, and can't put a listing live without an in-person check.
-- =============================================================================

create or replace function public.upscycle_record_inspection(
  p_product_id uuid,
  p_rating integer,
  p_condition text,
  p_outcome text,                      -- 'approve' | 'reject' | 'hold'
  p_checks jsonb default '{}'::jsonb,  -- identity, condition, function, complete, photos, description
  p_defects jsonb default '[]'::jsonb,
  p_notes text default '',             -- shown to buyers
  p_internal_notes text default ''     -- staff only
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_product public.upscycle_products%rowtype;
  v_agreement text;
  v_result text;
  v_code text;
  c_identity boolean := coalesce((p_checks->>'identity')::boolean, false);
  c_condition boolean := coalesce((p_checks->>'condition')::boolean, false);
  c_function boolean := coalesce((p_checks->>'function')::boolean, false);
  c_complete boolean := coalesce((p_checks->>'complete')::boolean, false);
  c_photos boolean := coalesce((p_checks->>'photos')::boolean, false);
  c_description boolean := coalesce((p_checks->>'description')::boolean, false);
begin
  if v_uid is null or not public.upscycle_can_verify() then
    raise exception 'Only the UPCYCLE team can rate items.';
  end if;
  if p_rating is null or p_rating not between 1 and 5 then
    raise exception 'Choose a rating from 1 to 5.';
  end if;
  if p_condition is null or p_condition not in ('new_unused', 'like_new', 'good', 'fair', 'poor') then
    raise exception 'Choose the condition.';
  end if;
  if p_outcome is null or p_outcome not in ('approve', 'reject', 'hold') then
    raise exception 'Unknown decision.';
  end if;

  select * into v_product from public.upscycle_products where id = p_product_id for update;
  if not found then
    raise exception 'Item not found.';
  end if;
  if v_product.seller_id = v_uid and not public.upscycle_has_role('super_admin') then
    raise exception 'You can''t rate your own item. Ask an admin to check it.';
  end if;
  if v_product.status not in ('awaiting_deposit', 'received', 'awaiting_verification', 'under_verification', 'available', 'rejected') then
    raise exception 'This item is % and can''t be rated right now.', replace(v_product.status, '_', ' ');
  end if;
  if p_outcome = 'approve' and not (c_identity and c_condition and c_function and c_complete and c_photos and c_description) then
    raise exception 'Finish every check before approving.';
  end if;
  if p_outcome <> 'approve' and coalesce(trim(p_notes), '') = '' then
    raise exception 'Add a note so the seller knows why.';
  end if;

  v_agreement := case abs(p_rating - v_product.seller_quality_rating)
    when 0 then 'agree' when 1 then 'adjusted' else 'disagree' end;
  v_result := case p_outcome
    when 'reject' then 'rejected'
    when 'hold' then 'further_review'
    else case when v_agreement = 'agree' and p_condition = v_product.condition_declared
      then 'approved' else 'approved_with_corrections' end
  end;

  update public.upscycle_products set
    verifier_quality_rating = p_rating,
    verifier_rating_agreement = v_agreement,
    verification_status = v_result,
    status = case p_outcome when 'approve' then 'available' when 'reject' then 'rejected' else 'under_verification' end,
    published_at = case p_outcome when 'approve' then coalesce(published_at, now()) else null end
  where id = p_product_id;

  insert into public.upscycle_product_inspections (
    product_id, inspector_id, identity_verified, condition_checked, functionality_checked,
    completeness_checked, photo_accuracy_checked, description_accuracy_checked,
    defects_found, seller_rating_agreement, verifier_rating, outcome, notes, internal_notes
  ) values (
    p_product_id, v_uid, c_identity, c_condition, c_function, c_complete, c_photos, c_description,
    coalesce(p_defects, '[]'::jsonb), v_agreement, p_rating, v_result, coalesce(p_notes, ''), coalesce(p_internal_notes, '')
  );

  insert into public.upscycle_product_condition_assessments (
    product_id, assessor_id, assessor_type, rating, condition_label, agreement_with_seller, defects, notes
  ) values (
    p_product_id, v_uid, 'verifier', p_rating, p_condition, v_agreement, coalesce(p_defects, '[]'::jsonb), coalesce(p_notes, '')
  );

  if p_outcome = 'approve' then
    v_code := 'INV-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
    insert into public.upscycle_inventory_items (
      school_id, product_id, seller_id, inventory_code, qr_payload, received_by, received_at, intake_condition, status
    ) values (
      v_product.school_id, p_product_id, v_product.seller_id, v_code,
      'UPCYCLE:' || v_code || ':' || v_product.listing_code, v_uid, now(), p_condition, 'available'
    )
    -- A re-check keeps the QR tag that is already on the item
    on conflict (product_id) do update set status = 'available', intake_condition = excluded.intake_condition
    returning inventory_code into v_code;
  else
    update public.upscycle_inventory_items set status = 'under_verification' where product_id = p_product_id;
  end if;

  insert into public.upscycle_notifications (user_id, category, title, body, link_url)
  values (
    v_product.seller_id, 'listing',
    case p_outcome when 'approve' then 'Your item is live: ' when 'reject' then 'We couldn''t accept: ' else 'We need another look at: ' end || v_product.title,
    'You rated it ' || v_product.seller_quality_rating || '/5. We rated it ' || p_rating || '/5.'
      || case when coalesce(trim(p_notes), '') <> '' then ' ' || trim(p_notes) else '' end,
    '/seller/listings'
  );

  return jsonb_build_object('ok', true, 'outcome', v_result, 'agreement', v_agreement, 'inventory_code', v_code);
end;
$$;

revoke all on function public.upscycle_record_inspection(uuid, integer, text, text, jsonb, jsonb, text, text) from public, anon;
grant execute on function public.upscycle_record_inspection(uuid, integer, text, text, jsonb, jsonb, text, text) to authenticated;

-- ---------------------------------------------------------------------------
-- Guard: only the team can write the verified rating
-- ---------------------------------------------------------------------------
create or replace function public.upscycle_guard_verified_rating()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- No user = server-side key or SQL editor
  if auth.uid() is null or public.upscycle_can_verify() then
    return new;
  end if;

  if tg_op = 'INSERT' then
    if new.verifier_quality_rating is not null
      or new.verifier_rating_agreement is not null
      or new.verification_status not in ('draft', 'pending_deposit')
      or new.status not in ('draft', 'awaiting_deposit') then
      raise exception 'New listings must be checked in person before they go live.';
    end if;
  elsif new.verifier_quality_rating is distinct from old.verifier_quality_rating
    or new.verifier_rating_agreement is distinct from old.verifier_rating_agreement
    or new.verification_status is distinct from old.verification_status then
    raise exception 'Only the UPCYCLE team can change the verified rating.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_upscycle_guard_verified_rating on public.upscycle_products;
create trigger trg_upscycle_guard_verified_rating
  before insert or update on public.upscycle_products
  for each row execute function public.upscycle_guard_verified_rating();

drop policy if exists "upscycle_assessments_insert" on public.upscycle_product_condition_assessments;
create policy "upscycle_assessments_insert" on public.upscycle_product_condition_assessments for insert
  with check (
    public.upscycle_can_verify()
    or (
      assessor_type = 'seller'
      and assessor_id = auth.uid()
      and exists (select 1 from public.upscycle_products p where p.id = product_id and p.seller_id = auth.uid())
    )
  );
