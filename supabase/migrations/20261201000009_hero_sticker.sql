-- Hero spinning sticker: use the brand tagline from the packaging.
update public.homepage_sections
   set content = content || '{"sticker_en":"your beauty, our passion","sticker_ar":"جمالك.. شغفنا"}'::jsonb
 where key = 'hero';
