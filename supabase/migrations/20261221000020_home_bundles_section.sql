-- Home page "Bundles" section, right after the categories. (Applied to the live project as data changes.)
do $$
begin
  if not exists (select 1 from public.homepage_sections where key = 'bundles') then
    update public.homepage_sections set sort_order = sort_order + 1
     where sort_order > (select sort_order from public.homepage_sections where key = 'categories');
    insert into public.homepage_sections (key, title_en, title_ar, subtitle_en, subtitle_ar, content, is_visible, sort_order)
    select 'bundles', 'Better together', 'مع بعض أحلى', 'Your whole routine in one pack, for less.', 'روتينك كله في باكدج واحدة، وبسعر أوفر.',
           '{"sticker_en":"your full routine, one pack","sticker_ar":"روتينك كله في باكدج"}', true, sort_order + 1
      from public.homepage_sections where key = 'categories';
  end if;
end $$;

-- Remove the "made for egypt" sticker from the welcome photo.
update public.homepage_sections
   set content = content || jsonb_build_object(
     'stickers_en', coalesce(content->'stickers_en', '[]'::jsonb) - 'made for egypt',
     'stickers_ar', coalesce(content->'stickers_ar', '[]'::jsonb) - 'معمول لمصر')
 where key = 'brand_intro';
