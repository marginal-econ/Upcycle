-- =============================================================================
-- UPCYCLE — MIGRATION 0009: STUDENT CATEGORIES
-- Run in Supabase Dashboard → SQL Editor (after 0008). Safe to run more than once.
--
-- Swaps the general marketplace categories for school ones. Existing categories
-- are renamed in place, so items already listed keep their category. Nothing is
-- deleted. Run this when you deploy: the site's menu links use the new names.
-- =============================================================================

insert into public.upscycle_categories
  (id, school_id, name, slug, description, icon_name, sort_order, default_commission_rate, is_active)
values
  ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'Textbooks & Revision Guides', 'textbooks', 'IGCSE, AS and A Level textbooks, revision guides and past papers', 'BookOpen', 1, 8.00, true),
  ('10000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000001', 'Sports Gear', 'sports', 'Bats, racquets, balls, boots, pads and training kit', 'Volleyball', 2, 10.00, true),
  ('10000000-0000-0000-0000-000000000011', '00000000-0000-0000-0000-000000000001', 'Calculators & Stationery', 'stationery', 'Scientific and graphing calculators, geometry sets, files and pens', 'Calculator', 3, 10.00, true),
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Laptops & Gadgets', 'gadgets', 'Laptops, tablets, headphones, chargers, keyboards and cameras', 'Laptop', 4, 10.00, true),
  ('10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001', 'Uniforms & Clothes', 'uniforms', 'School uniform, PE kit, blazers, hoodies and shoes', 'Shirt', 5, 9.00, true),
  ('10000000-0000-0000-0000-000000000010', '00000000-0000-0000-0000-000000000001', 'Bags & Bottles', 'bags-bottles', 'School bags, sports bags, water bottles and lunch boxes', 'Backpack', 6, 10.00, true),
  ('10000000-0000-0000-0000-000000000007', '00000000-0000-0000-0000-000000000001', 'Art & Lab Supplies', 'art-lab', 'Lab coats, goggles, sketchbooks, paints and project materials', 'FlaskConical', 7, 10.00, true),
  ('10000000-0000-0000-0000-000000000012', '00000000-0000-0000-0000-000000000001', 'Novels & Reading', 'novels', 'Fiction, non-fiction, comics and set texts', 'BookMarked', 8, 8.00, true),
  ('10000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000001', 'Music', 'music', 'Guitars, keyboards, ukuleles, stands and sheet music', 'Music', 9, 10.00, true),
  ('10000000-0000-0000-0000-000000000013', '00000000-0000-0000-0000-000000000001', 'Cycles & Skates', 'cycles', 'Cycles, skateboards, skates, helmets and locks', 'Bike', 10, 10.00, true),
  ('10000000-0000-0000-0000-000000000009', '00000000-0000-0000-0000-000000000001', 'Games & Hobbies', 'games', 'Board games, chess sets, puzzles, cards and collectibles', 'Dices', 11, 10.00, true),
  ('10000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'Desk & Room', 'desk-room', 'Study lamps, chairs, organisers and shelves', 'LampDesk', 12, 7.00, true)
on conflict (id) do update set
  name = excluded.name,
  slug = excluded.slug,
  description = excluded.description,
  icon_name = excluded.icon_name,
  sort_order = excluded.sort_order,
  default_commission_rate = excluded.default_commission_rate,
  is_active = true;

-- Novels keep the 8% rate they had under Books
insert into public.upscycle_commission_rules (id, school_id, category_id, name, rate_percent, minimum_fee, is_global_default, is_active)
values ('20000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000012', 'Novels Rate', 8.00, 0.00, false, true)
on conflict (id) do nothing;

-- Photography is now part of Laptops & Gadgets
update public.upscycle_products set category_id = '10000000-0000-0000-0000-000000000001' where category_id = '10000000-0000-0000-0000-000000000008';
update public.upscycle_categories set is_active = false where id = '10000000-0000-0000-0000-000000000008';

-- The sample book is a general read, not a textbook
update public.upscycle_products set category_id = '10000000-0000-0000-0000-000000000012' where slug = 'demo-atomic-habits-hardcover' and is_demo = true;

-- Questions sellers answer for each category
insert into public.upscycle_category_attributes
  (category_id, name, slug, field_type, options, is_required, is_filterable, sort_order, placeholder)
values
  ('10000000-0000-0000-0000-000000000002', 'Subject', 'subject', 'text', '[]', true, true, 1, 'Physics, Maths, Economics'),
  ('10000000-0000-0000-0000-000000000002', 'Level', 'level', 'select', '["Middle school", "IGCSE", "AS Level", "A Level", "Other"]', true, true, 2, null),
  ('10000000-0000-0000-0000-000000000005', 'Sport', 'sport', 'select', '["Cricket", "Football", "Badminton", "Basketball", "Volleyball", "Tennis", "Table tennis", "Athletics", "Swimming", "Other"]', true, true, 1, null),
  ('10000000-0000-0000-0000-000000000005', 'Size', 'size', 'text', '[]', false, true, 2, 'Size 5 ball, UK 8 boots'),
  ('10000000-0000-0000-0000-000000000011', 'Type', 'type', 'select', '["Scientific calculator", "Graphing calculator", "Geometry set", "Files and folders", "Pens and pencils", "Other"]', true, true, 1, null),
  ('10000000-0000-0000-0000-000000000012', 'Author', 'author', 'text', '[]', false, true, 1, null),
  ('10000000-0000-0000-0000-000000000013', 'Type', 'type', 'select', '["Cycle", "Skateboard", "Skates", "Helmet", "Lock or accessory"]', true, true, 1, null),
  ('10000000-0000-0000-0000-000000000013', 'Size', 'size', 'text', '[]', false, true, 2, '26 inch, medium')
on conflict (category_id, slug) do nothing;
