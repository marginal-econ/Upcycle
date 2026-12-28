-- Move any cycles listings to Other Legal Items and deactivate Cycles
update public.upscycle_products
set category_id = '10000000-0000-0000-0000-000000000014'
where category_id = '10000000-0000-0000-0000-000000000013';

update public.upscycle_categories
set is_active = false
where slug = 'cycles';
