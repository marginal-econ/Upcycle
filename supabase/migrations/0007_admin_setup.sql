-- =============================================================================
-- UPCYCLE — MIGRATION 0007: FULL SUPER ADMIN & SALES OPERATOR SETUP
--
-- SECURITY: Never store admin passwords in Git or source code!
-- Step 1: Register your admin account via https://upcycle-2-0.marginal-econ.workers.dev/register
--         (or create it in Supabase Dashboard → Authentication → Users → Add User).
-- Step 2: Replace 'YOUR_ADMIN_EMAIL@EXAMPLE.COM' below with your email and run.
--
-- This grants ALL permissions so the admin can:
--   - View & manage all listings, users, and orders
--   - Inspect & physically verify items
--   - Operate the Physical POS terminal & record cash/digital sales
--   - Manage inventory & QR tags
--   - Reconcile daily cash
--   - Change commissions & record seller settlements
--   - Resolve disputes & audit logs
-- =============================================================================

do $$
declare
  v_admin_email text := 'YOUR_ADMIN_EMAIL@EXAMPLE.COM';
  v_user_id uuid;
  v_school_id uuid := '00000000-0000-0000-0000-000000000001';
begin
  select id into v_user_id
  from auth.users
  where lower(email) = lower(v_admin_email)
  limit 1;

  if v_user_id is null then
    raise exception 'User % not found in auth.users. Create the user in /register or Supabase Auth first.', v_admin_email;
  end if;

  -- Ensure profile exists and is active & verified
  insert into public.upscycle_profiles (id, school_id, email, full_name, is_minor, account_status, community_verified, community_verified_at)
  select u.id, v_school_id, u.email,
         coalesce(u.raw_user_meta_data->>'full_name', 'UPCYCLE Administrator'),
         false, 'active', true, now()
  from auth.users u where u.id = v_user_id
  on conflict (id) do update
    set account_status = 'active',
        community_verified = true,
        community_verified_at = now(),
        is_minor = false;

  -- Grant every operational & administrative role
  insert into public.upscycle_user_roles (user_id, role_id, school_id)
  select v_user_id, r.id, v_school_id
  from public.upscycle_roles r
  where r.slug in (
    'super_admin',
    'school_admin',
    'inventory_operator',
    'verification_operator',
    'pos_operator',
    'seller',
    'buyer'
  )
  on conflict (user_id, role_id) do nothing;

  -- Approve school membership
  insert into public.upscycle_school_memberships (school_id, user_id, membership_type, status, verified_at)
  values (v_school_id, v_user_id, 'admin', 'approved', now())
  on conflict (school_id, user_id) do update set status = 'approved', membership_type = 'admin';

  raise notice 'Granted full Super Admin + Sales/POS/Verification access to % (%)', v_admin_email, v_user_id;
end;
$$;
