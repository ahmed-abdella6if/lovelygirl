-- Rename the store from "Lovely Girl Club" to "Lovely Girl" to match the logo.
-- Social handles/URLs (e.g. @lovelygirl.club) are left untouched.
create or replace function pg_temp.rn(t text) returns text language sql immutable as $$
  select replace(replace(replace(t, 'Lovely Girl Club', 'Lovely Girl'), 'لافلي جيرل كلوب', 'لافلي جيرل'), 'lovely girl club', 'lovely girl')
$$;

update public.website_settings set value = pg_temp.rn(value::text)::jsonb
 where value::text ~* 'lovely girl club|لافلي جيرل كلوب';

update public.homepage_sections set
  title_en = pg_temp.rn(title_en), title_ar = pg_temp.rn(title_ar),
  subtitle_en = pg_temp.rn(subtitle_en), subtitle_ar = pg_temp.rn(subtitle_ar),
  content = pg_temp.rn(content::text)::jsonb
 where concat_ws(' ', title_en, title_ar, subtitle_en, subtitle_ar, content::text) ~* 'lovely girl club|لافلي جيرل كلوب';

update public.content_pages set
  title_en = pg_temp.rn(title_en), title_ar = pg_temp.rn(title_ar),
  body_en = pg_temp.rn(body_en), body_ar = pg_temp.rn(body_ar),
  meta_description_en = pg_temp.rn(meta_description_en), meta_description_ar = pg_temp.rn(meta_description_ar)
 where concat_ws(' ', title_en, title_ar, body_en, body_ar, meta_description_en, meta_description_ar) ~* 'lovely girl club|لافلي جيرل كلوب';

update public.faqs set question_en = pg_temp.rn(question_en), question_ar = pg_temp.rn(question_ar),
  answer_en = pg_temp.rn(answer_en), answer_ar = pg_temp.rn(answer_ar)
 where concat_ws(' ', question_en, question_ar, answer_en, answer_ar) ~* 'lovely girl club|لافلي جيرل كلوب';
