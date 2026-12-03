-- "Bundles" category for bundle products (assign bundles to it in Admin → Products).
insert into public.categories (slug, name_en, name_ar, description_en, description_ar, image_url, sort_order, is_visible)
values ('bundles', 'Bundles', 'باندلز',
  'Your full routine in one box — and you save when you buy them together.',
  'روتينك كله في باكدج واحدة — وبتوفّري لما تشتريهم مع بعض.',
  '/images/welcome-club.webp', 4, true)
on conflict (slug) do nothing;
