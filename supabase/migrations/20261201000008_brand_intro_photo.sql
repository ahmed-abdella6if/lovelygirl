-- "Welcome to the club, lovely." section: real brand photo instead of the placeholder art.
update public.homepage_sections
   set content = jsonb_set(content, '{image}', '"/images/welcome-club.webp"')
 where key = 'brand_intro' and content->>'image' = '/seed/brand.svg';
