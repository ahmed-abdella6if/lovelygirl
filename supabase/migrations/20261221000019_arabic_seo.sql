-- Arabic SEO title/description for products (the existing meta_title/meta_description are the English ones).
alter table public.products
  add column if not exists meta_title_ar text,
  add column if not exists meta_description_ar text;

update public.products p set meta_title_ar = v.t, meta_description_ar = v.d
from (values
  ('facial-gel-cleanser', 'غسول جل للبشرة الدهنية والمختلطة 200 مل',
   'غسول وجه جل للبشرة الدهنية والمختلطة من لافلي جيرل، بحمض الساليسيليك والزنك والنياسيناميد وزيت شجرة الشاي. 200 مل، وتوصيل لكل محافظات مصر.'),
  ('facial-spray-toner', 'تونر سبراي للبشرة الدهنية والمختلطة 200 مل',
   'تونر سبراي منعش للبشرة الدهنية والمختلطة من لافلي جيرل، بالماتشا والنياسيناميد وحمض الساليسيليك والبانثينول. 200 مل، وتوصيل لكل محافظات مصر.'),
  ('ceramide-cream-gel', 'مرطب كريم جل بالسيراميد للبشرة الدهنية والمختلطة',
   'مرطب كريم جل خفيف من لافلي جيرل بـ 3 أنواع سيراميد ونياسيناميد وسكوالين وهيالورونيك أسيد، لترطيب البشرة الدهنية والمختلطة. 50 جم، وتوصيل لكل محافظات مصر.'),
  ('lovely-girl-3-step-skincare-routine', 'روتين العناية بالبشرة الدهنية 3 خطوات: غسول وتونر ومرطب',
   'روتين كامل للبشرة الدهنية والمختلطة من لافلي جيرل في باكدج واحدة: غسول وتونر ومرطب جل بالسيراميد، بسعر أوفر من شرائهم منفصلين.')
) as v(slug, t, d)
where p.slug = v.slug and p.meta_title_ar is null and p.meta_description_ar is null;
