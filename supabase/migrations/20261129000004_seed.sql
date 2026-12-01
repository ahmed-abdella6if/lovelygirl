-- =====================================================================
-- Lovely Girl — initial configuration & placeholder catalog
-- Everything here is editable from /admin. Replace sample products & images before launch.
-- =====================================================================

-- ---------- settings ----------
insert into public.website_settings (key, value) values
('general', jsonb_build_object(
  'store_name_en','Lovely Girl','store_name_ar','لافلي جيرل',
  'logo_url','/brand/logo.webp','favicon_url','/brand/favicon-48.png',
  'email','hello@lovelygirlclub.com','phone','01228399840','whatsapp','201228399840',
  'currency','EGP','default_lang','en',
  'tax_enabled',false,'tax_rate',14,'tax_inclusive',true,
  'store_open',true,'maintenance_mode',false,
  'maintenance_message_en','We are glowing up! Back very soon 💋',
  'maintenance_message_ar','بنجهّز حاجة حلوة! راجعين قريب جدًا 💋',
  'low_stock_threshold',5)),
('payments', jsonb_build_object(
  'cod_enabled',true,'paymob_enabled',false,
  'cod_note_en','Pay in cash when your order arrives.',
  'cod_note_ar','ادفعي كاش لما الأوردر يوصلك.',
  'paymob_note_en','Cards, wallets & more — secured by Paymob.',
  'paymob_note_ar','كروت ومحافظ إلكترونية وأكتر — مؤمّنة بواسطة Paymob.')),
('seo', jsonb_build_object(
  'meta_title_en','Lovely Girl — Skincare that gets you',
  'meta_title_ar','لافلي جيرل — سكين كير بيفهمك',
  'meta_description_en','Toners, cleansers and moisturizers for the main-character glow. Delivered across Egypt.',
  'meta_description_ar','تونر، غسول ومرطب لبشرة بطلة القصة. توصيل لكل محافظات مصر.',
  'og_image','/brand/og.jpg')),
('announcement', jsonb_build_object(
  'enabled',true,
  'text_en','Free shipping on orders over {threshold} ✿ Cash on delivery available',
  'text_ar','شحن مجاني للطلبات فوق {threshold} ✿ الدفع عند الاستلام متاح',
  'bg_color','#DB2429','text_color','#FFF9F1','link','/shop',
  'countdown_enabled',false,'countdown_ends_at',null)),
('contact', jsonb_build_object(
  'email','hello@lovelygirlclub.com','phone','01228399840','whatsapp','201228399840',
  'address_en','Cairo, Egypt','address_ar','القاهرة، مصر',
  'hours_en','Sat – Thu · 11am – 9pm','hours_ar','السبت – الخميس · ١١ص – ٩م',
  'whatsapp_message_en','Hi Lovely Girl! 💌','whatsapp_message_ar','أهلاً لافلي جيرل! 💌',
  'floating_whatsapp',true)),
('footer', jsonb_build_object(
  'about_en','Skincare essentials for girls who glow on their own terms. Made for real routines, real skin and real life in Egypt.',
  'about_ar','أساسيات سكين كير لكل بنت بتلمع على طريقتها. معمولة لروتين حقيقي وبشرة حقيقية وحياة حقيقية في مصر.',
  'copyright_en','© Lovely Girl. All rights reserved.',
  'copyright_ar','© لافلي جيرل. جميع الحقوق محفوظة.',
  'links', jsonb_build_array(
    jsonb_build_object('label_en','Shop all','label_ar','كل المنتجات','url','/shop'),
    jsonb_build_object('label_en','About us','label_ar','عنّا','url','/about'),
    jsonb_build_object('label_en','FAQ','label_ar','الأسئلة الشائعة','url','/faq'),
    jsonb_build_object('label_en','Track your order','label_ar','تتبعي طلبك','url','/track'),
    jsonb_build_object('label_en','Contact','label_ar','تواصلي معانا','url','/contact')),
  'policy_links', jsonb_build_array(
    jsonb_build_object('label_en','Privacy Policy','label_ar','سياسة الخصوصية','url','/pages/privacy'),
    jsonb_build_object('label_en','Terms & Conditions','label_ar','الشروط والأحكام','url','/pages/terms'),
    jsonb_build_object('label_en','Shipping & Returns','label_ar','الشحن والاسترجاع','url','/pages/shipping-returns'))));

-- ---------- social ----------
insert into public.social_links (platform, label, url, is_enabled, sort_order) values
('instagram','@lovelygirl.club','https://www.instagram.com/lovelygirl.club?hvrq=emllcXlyYndiOHY2', true, 1),
('facebook','Lovely Girl Club','https://www.facebook.com/profile.php?id=61597064611018', true, 2),
('whatsapp','01228399840','https://wa.me/201228399840', true, 3),
('tiktok','TikTok','https://www.tiktok.com/', false, 4);

-- ---------- shipping ----------
insert into public.shipping_settings (id, default_fee, free_shipping_enabled, free_shipping_threshold)
values (1, 60, true, 1000);

insert into public.shipping_governorates (name_en, name_ar, fee, estimate_en, estimate_ar, sort_order) values
('Cairo','القاهرة',50,'1–2 business days','١–٢ يوم عمل',1),
('Giza','الجيزة',50,'1–2 business days','١–٢ يوم عمل',2),
('Alexandria','الإسكندرية',60,'2–3 business days','٢–٣ أيام عمل',3),
('Qalyubia','القليوبية',60,'2–3 business days','٢–٣ أيام عمل',4),
('Sharqia','الشرقية',65,'2–4 business days','٢–٤ أيام عمل',5),
('Dakahlia','الدقهلية',65,'2–4 business days','٢–٤ أيام عمل',6),
('Gharbia','الغربية',65,'2–4 business days','٢–٤ أيام عمل',7),
('Monufia','المنوفية',65,'2–4 business days','٢–٤ أيام عمل',8),
('Beheira','البحيرة',65,'2–4 business days','٢–٤ أيام عمل',9),
('Kafr El Sheikh','كفر الشيخ',65,'2–4 business days','٢–٤ أيام عمل',10),
('Damietta','دمياط',65,'2–4 business days','٢–٤ أيام عمل',11),
('Port Said','بورسعيد',70,'2–4 business days','٢–٤ أيام عمل',12),
('Ismailia','الإسماعيلية',70,'2–4 business days','٢–٤ أيام عمل',13),
('Suez','السويس',70,'2–4 business days','٢–٤ أيام عمل',14),
('Faiyum','الفيوم',70,'3–5 business days','٣–٥ أيام عمل',15),
('Beni Suef','بني سويف',75,'3–5 business days','٣–٥ أيام عمل',16),
('Minya','المنيا',75,'3–5 business days','٣–٥ أيام عمل',17),
('Asyut','أسيوط',80,'3–5 business days','٣–٥ أيام عمل',18),
('Sohag','سوهاج',80,'3–5 business days','٣–٥ أيام عمل',19),
('Qena','قنا',85,'4–6 business days','٤–٦ أيام عمل',20),
('Luxor','الأقصر',85,'4–6 business days','٤–٦ أيام عمل',21),
('Aswan','أسوان',90,'4–6 business days','٤–٦ أيام عمل',22),
('Red Sea','البحر الأحمر',95,'4–7 business days','٤–٧ أيام عمل',23),
('Matrouh','مطروح',95,'4–7 business days','٤–٧ أيام عمل',24),
('New Valley','الوادي الجديد',100,'5–7 business days','٥–٧ أيام عمل',25),
('North Sinai','شمال سيناء',100,'5–7 business days','٥–٧ أيام عمل',26),
('South Sinai','جنوب سيناء',100,'5–7 business days','٥–٧ أيام عمل',27);

insert into public.shipping_areas (governorate_id, name_en, name_ar, fee, sort_order)
select g.id, a.en, a.ar, a.fee, a.ord from public.shipping_governorates g
join (values
  ('Cairo','Nasr City','مدينة نصر',null::numeric,1),('Cairo','Heliopolis','مصر الجديدة',null,2),
  ('Cairo','New Cairo / 5th Settlement','القاهرة الجديدة / التجمع',null,3),('Cairo','Maadi','المعادي',null,4),
  ('Cairo','Downtown','وسط البلد',null,5),('Cairo','Shubra','شبرا',null,6),('Cairo','Mokattam','المقطم',null,7),
  ('Cairo','Zamalek','الزمالك',null,8),('Cairo','El Shorouk','الشروق',60,9),('Cairo','Madinaty','مدينتي',60,10),
  ('Cairo','New Administrative Capital','العاصمة الإدارية',70,11),('Cairo','Other areas','مناطق أخرى',null,99),
  ('Giza','Dokki','الدقي',null,1),('Giza','Mohandessin','المهندسين',null,2),('Giza','Haram / Faisal','الهرم / فيصل',null,3),
  ('Giza','6th of October','٦ أكتوبر',60,4),('Giza','Sheikh Zayed','الشيخ زايد',60,5),('Giza','Other areas','مناطق أخرى',null,99),
  ('Alexandria','Smouha','سموحة',null,1),('Alexandria','Sidi Gaber','سيدي جابر',null,2),('Alexandria','Miami','ميامي',null,3),
  ('Alexandria','Agami','العجمي',null,4),('Alexandria','Other areas','مناطق أخرى',null,99)
) as a(gov, en, ar, fee, ord) on a.gov = g.name_en;

-- ---------- categories ----------
insert into public.categories (slug, name_en, name_ar, description_en, description_ar, image_url, accent_color, sort_order) values
('toners','Toners','تونر','Prep, plump and balance — the step your skin has been waiting for.','حضّري بشرتك، رطّبيها ووازنيها — الخطوة اللي بشرتك مستنياها.','/seed/cat-toners.svg','#FFD3CE',1),
('cleansers','Cleansers','غسول','Gentle cleansers that wash away the day, never the glow.','غسول لطيف يشيل تعب اليوم، من غير ما يشيل اللمعة.','/seed/cat-cleansers.svg','#FFE6D5',2),
('moisturizers','Moisturizers','مرطب','Hydration that feels like a hug for your face.','ترطيب إحساسه زي حضن لوشك.','/seed/cat-moisturizers.svg','#F9DDE6',3);

-- ---------- sample products (placeholders — edit or replace in /admin) ----------
with p as (
  insert into public.products (slug, sku, name_en, name_ar, short_desc_en, short_desc_ar, description_en, description_ar,
    ingredients_en, ingredients_ar, benefits_en, benefits_ar, how_to_use_en, how_to_use_ar, details_en, details_ar,
    skin_types, size_label, badge_en, badge_ar, price, sale_price, stock, is_featured, is_best_seller, sort_order)
  values
  ('glow-juice-toner','LGC-TN-001','Glow Juice Toner','تونر جلو جوس',
   'Niacinamide + rose water for an instant juicy glow.','نياسيناميد + ماء ورد للمعة فورية.',
   'A lightweight, alcohol-free toner that preps skin, softens texture and leaves a fresh dewy finish. Your everyday glow step.',
   'تونر خفيف خالي من الكحول بيجهّز البشرة، بينعّم الملمس وبيسيب لمعة ندية. خطوة اللمعة اليومية.',
   'Rose water, Niacinamide 4%, Glycerin, Panthenol, Allantoin',
   'ماء الورد، نياسيناميد ٤٪، جليسرين، بانثينول، ألانتوين',
   E'Boosts radiance\nRefines the look of pores\nHydrates without stickiness',
   E'بيزوّد النضارة\nبيصغّر مظهر المسام\nبيرطب من غير لزوجة',
   E'After cleansing, pat onto face with hands or a cotton pad.\nFollow with moisturizer. AM & PM.',
   E'بعد الغسول، وزّعيه على الوش بإيدك أو بقطنة.\nكمّلي بالمرطب. صباحًا ومساءً.',
   'Alcohol-free · Fragrance-free · Dermatologically tested','خالي من الكحول · خالي من العطور · مختبر جلديًا',
   array['all','dry','combination'],'200 ml','Bestie pick','اختيار البيستي', 420, 349, 40, true, true, 1),
  ('calm-down-toner','LGC-TN-002','Calm Down Toner','تونر كالم داون',
   'Centella & green tea for skin that needs a moment.','سنتيلا وشاي أخضر للبشرة اللي محتاجة تهدى.',
   'Soothing toner for sensitive or stressed-out skin. Calms redness and restores comfort in seconds.',
   'تونر مهدّئ للبشرة الحساسة أو المجهدة. بيهدّي الاحمرار ويرجّع الراحة في ثواني.',
   'Centella Asiatica, Green Tea extract, Madecassoside, Beta-glucan',
   'سنتيلا أسياتيكا، مستخلص الشاي الأخضر، ماديكاسوسيد، بيتا جلوكان',
   E'Soothes redness\nStrengthens the skin barrier\nCooling, refreshing feel',
   E'بيهدّي الاحمرار\nبيقوّي حاجز البشرة\nإحساس منعش وبارد',
   E'Pat onto clean skin morning and night.','وزّعيه على بشرة نضيفة صباحًا ومساءً.',
   'Suitable for sensitive skin','مناسب للبشرة الحساسة',
   array['sensitive','oily','combination'],'200 ml',null,null, 380, null, 35, false, true, 2),
  ('fresh-start-toner','LGC-TN-003','Fresh Start Toner','تونر فريش ستارت',
   'Gentle PHA exfoliating toner for smooth, bright skin.','تونر مقشّر لطيف بالـPHA لبشرة ناعمة ومشرقة.',
   'A gentle exfoliating toner with PHA and lactic acid that smooths, brightens and unclogs — without the sting.',
   'تونر مقشّر لطيف بالـPHA وحمض اللاكتيك بينعّم ويفتّح وينضّف المسام — من غير حرقان.',
   'Gluconolactone (PHA), Lactic acid, Aloe vera, Glycerin',
   'جلوكونولاكتون (PHA)، حمض اللاكتيك، صبار، جليسرين',
   E'Smooths rough texture\nBrightens dull skin\nHelps unclog pores',
   E'بينعّم الملمس الخشن\nبيفتّح البشرة الباهتة\nبيساعد في تنضيف المسام',
   E'Use in the evening, 3–4 times a week. Always wear SPF in the morning.',
   E'استخدميه بالليل ٣–٤ مرات في الأسبوع. لازم واقي شمس الصبح.',
   'Patch test before first use','اعملي اختبار حساسية قبل أول استخدام',
   array['oily','combination','normal'],'150 ml','New','جديد', 450, null, 25, true, false, 3),
  ('bubble-crush-cleanser','LGC-CL-001','Bubble Crush Gel Cleanser','غسول بابل كراش جل',
   'A bouncy gel that foams into a soft, clean crush.','جل بيتحول لرغوة ناعمة ونضافة تحبيها.',
   'Low-pH gel cleanser that removes oil, sunscreen and daily grime while keeping skin soft and comfortable.',
   'غسول جل بـpH منخفض بيشيل الدهون وواقي الشمس وتراب اليوم وبيسيب البشرة ناعمة ومرتاحة.',
   'Amino acid surfactants, Salicylic acid 0.5%, Tea tree, Panthenol',
   'منظفات الأحماض الأمينية، ساليسيليك أسيد ٠٫٥٪، شجرة الشاي، بانثينول',
   E'Deep clean without dryness\nBalances oil\nHelps prevent breakouts',
   E'تنضيف عميق من غير جفاف\nبيوازن الدهون\nبيساعد يمنع الحبوب',
   E'Massage onto damp skin for 30–60 seconds, rinse with lukewarm water.',
   E'دلّكيه على بشرة مبلولة ٣٠–٦٠ ثانية واشطفي بمية فاترة.',
   'Soap-free · pH 5.5','خالي من الصابون · pH ٥٫٥',
   array['oily','combination'],'150 ml','Bestseller','الأكثر مبيعًا', 320, 279, 60, true, true, 4),
  ('milky-hug-cleanser','LGC-CL-002','Milky Hug Cream Cleanser','غسول ميلكي هاج كريمي',
   'Creamy, milky cleanser for skin that loves comfort.','غسول كريمي لبني للبشرة اللي بتحب الدلع.',
   'A rich, non-foaming milk cleanser that melts away makeup and impurities while protecting moisture.',
   'غسول لبني غني بدون رغوة بيذوّب المكياج والشوائب وبيحافظ على الترطيب.',
   'Oat milk, Ceramides, Squalane, Shea butter',
   'حليب الشوفان، سيراميد، سكوالين، زبدة الشيا',
   E'Cleanses without stripping\nSoftens dry patches\nRemoves light makeup',
   E'بينضّف من غير ما ينشّف\nبينعّم الأماكن الجافة\nبيشيل المكياج الخفيف',
   E'Massage onto dry or damp skin, then rinse or wipe off.','دلّكيه على بشرة ناشفة أو مبلولة، واشطفي أو امسحي.',
   'Non-foaming · Fragrance-free','بدون رغوة · خالي من العطور',
   array['dry','sensitive','normal'],'150 ml',null,null, 340, null, 30, false, false, 5),
  ('pore-pop-cleanser','LGC-CL-003','Pore Pop Foam Cleanser','غسول بور بوب فوم',
   'Clay-infused foam for pores that need a reset.','رغوة بالطين للمسام اللي محتاجة ريستارت.',
   'A refreshing foam cleanser with kaolin clay that lifts excess oil and leaves skin matte and fresh.',
   'غسول رغوي منعش بطين الكاولين بيشيل الدهون الزيادة وبيسيب البشرة مطفية ومنتعشة.',
   'Kaolin clay, Zinc PCA, Niacinamide, Green tea',
   'طين الكاولين، زنك PCA، نياسيناميد، شاي أخضر',
   E'Controls shine\nClarifies pores\nFresh matte finish',
   E'بيتحكم في اللمعة\nبينقّي المسام\nلمسة مطفية منعشة',
   E'Lather with water and massage onto face. Rinse well.','اعملي رغوة بالمية ودلّكي الوش. اشطفي كويس.',
   'Best for oily skin','الأفضل للبشرة الدهنية',
   array['oily'],'120 ml',null,null, 300, 259, 4, false, false, 6),
  ('cloud-kiss-gel-cream','LGC-MO-001','Cloud Kiss Gel Cream','جل كريم كلاود كيس',
   'Weightless water-gel hydration that sinks right in.','ترطيب جل مائي خفيف بيتشرب فورًا.',
   'An airy gel-cream with hyaluronic acid that floods skin with hydration and leaves a soft, bouncy finish. Perfect under makeup.',
   'جل كريم خفيف بالهيالورونيك أسيد بيغرق البشرة ترطيب وبيسيب لمسة ناعمة. مثالي تحت المكياج.',
   'Hyaluronic acid complex, Watermelon extract, Betaine, Niacinamide',
   'مركب الهيالورونيك أسيد، مستخلص البطيخ، بيتاين، نياسيناميد',
   E'72-hour feel of hydration\nNon-greasy\nMakeup friendly',
   E'إحساس ترطيب يدوم\nمش دهني\nمناسب تحت المكياج',
   E'Apply a pea-sized amount after toner, AM & PM.','حطّي كمية قد حبة البسلة بعد التونر، صباحًا ومساءً.',
   'Oil-free · Non-comedogenic','خالي من الزيوت · لا يسد المسام',
   array['oily','combination','normal'],'50 ml','Fan fave','مفضّل البنات', 480, null, 45, true, true, 7),
  ('barrier-bestie-cream','LGC-MO-002','Barrier Bestie Cream','كريم بارير بيستي',
   'Ceramide cream that has your skin barrier''s back.','كريم سيراميد بيسند حاجز بشرتك.',
   'A rich but breathable cream with ceramides and peptides that repairs, comforts and locks in moisture overnight.',
   'كريم غني ومريح بالسيراميد والببتيدات بيصلّح ويهدّي ويقفل الترطيب طول الليل.',
   'Ceramide NP/AP/EOP, Peptides, Cholesterol, Squalane, Shea butter',
   'سيراميد NP/AP/EOP، ببتيدات، كوليسترول، سكوالين، زبدة الشيا',
   E'Repairs the skin barrier\nRelieves tightness\nDeep, lasting moisture',
   E'بيصلّح حاجز البشرة\nبيخفف الشد\nترطيب عميق ودايم',
   E'Warm between fingertips and press onto skin as the last step of your routine.',
   E'دفّيه بين صوابعك واضغطيه على البشرة كآخر خطوة في الروتين.',
   'Fragrance-free · Suitable for sensitive skin','خالي من العطور · مناسب للبشرة الحساسة',
   array['dry','sensitive','normal'],'50 ml',null,null, 520, 449, 20, true, false, 8),
  ('dewy-date-moisturizer','LGC-MO-003','Dewy Date Moisturizer SPF 30','مرطب ديوي ديت SPF 30',
   'Moisture + daily sun protection in one dewy step.','ترطيب + حماية من الشمس في خطوة واحدة ندية.',
   'A daily moisturizer with broad-spectrum SPF 30 that hydrates and protects with zero white cast.',
   'مرطب يومي بحماية SPF 30 واسعة المدى بيرطّب ويحمي من غير أي أثر أبيض.',
   'UV filters, Vitamin E, Glycerin, Centella',
   'فلاتر حماية من الأشعة، فيتامين E، جليسرين، سنتيلا',
   E'Hydrates and protects\nNo white cast\nGlowy finish',
   E'بيرطّب وبيحمي\nمن غير أثر أبيض\nلمسة لامعة',
   E'Apply generously as the last step every morning. Reapply every 2 hours in the sun.',
   E'حطّيه بكمية كافية كآخر خطوة كل صباح. جدّدي كل ساعتين في الشمس.',
   'Broad spectrum SPF 30','حماية واسعة المدى SPF 30',
   array['all','normal','combination'],'50 ml',null,null, 460, null, 0, false, false, 9)
  returning id, slug
)
insert into public.product_categories (product_id, category_id)
select p.id, c.id from p join public.categories c on c.slug =
  case when p.slug like '%toner%' then 'toners' when p.slug like '%cleanser%' then 'cleansers' else 'moisturizers' end;

insert into public.product_images (product_id, url, alt_en, sort_order)
select p.id, '/seed/' || p.slug || '-' || n || '.svg', p.name_en, n
  from public.products p cross join generate_series(1, 2) n;

-- one product with size variants
insert into public.product_variants (product_id, name_en, name_ar, sku, price, sale_price, stock, sort_order)
select id, v.en, v.ar, v.sku, v.price, v.sale, v.stock, v.ord from public.products,
  (values ('100 ml','١٠٠ مل','LGC-TN-001-100',260::numeric,219::numeric,30,1),
          ('200 ml','٢٠٠ مل','LGC-TN-001-200',420,349,40,2)) as v(en, ar, sku, price, sale, stock, ord)
 where slug = 'glow-juice-toner';

-- ---------- homepage sections (order + visibility editable) ----------
insert into public.homepage_sections (key, title_en, title_ar, subtitle_en, subtitle_ar, content, sort_order) values
('hero','Skincare that gets you.','سكين كير بيفهمك.',
 'Toners, cleansers and moisturizers for your main-character glow — no 12-step routine required.',
 'تونر، غسول ومرطب لبشرة بطلة القصة — من غير روتين ١٢ خطوة.',
 jsonb_build_object('eyebrow_en','New season · New glow','eyebrow_ar','موسم جديد · لمعة جديدة',
   'cta_en','Shop now','cta_ar','تسوّقي دلوقتي','cta_link','/shop',
   'secondary_cta_en','Find your routine','secondary_cta_ar','اعرفي روتينك','secondary_cta_link','/shop?sort=popular',
   'image_desktop','/seed/hero.svg','image_mobile','/seed/hero-mobile.svg',
   'sticker_en','your beauty, our passion','sticker_ar','جمالك.. شغفنا'), 1),
('categories','Pick your step','اختاري خطوتك','Three steps. Endless glow.','٣ خطوات. لمعة ملهاش آخر.','{}'::jsonb, 2),
('best_sellers','The girls are obsessed','البنات مدمنينه','Our most-loved essentials right now.','أكتر منتجات بيحبوها دلوقتي.',
 jsonb_build_object('source','best_sellers','limit',8), 3),
('brand_intro','Welcome to the club, lovely.','أهلاً بيكي في الكلوب يا لافلي.',null,null,
 jsonb_build_object(
   'body_en','Lovely Girl started with one idea: skincare should feel like getting ready with your best friend — fun, honest and zero pressure. We pick the essentials that actually work, so your routine stays simple and your glow stays real.',
   'body_ar','لافلي جيرل بدأ بفكرة واحدة: السكين كير لازم يكون إحساسه زي ما تجهزي مع صاحبتك الأنتيم — فرفشة وصراحة ومن غير ضغط. بنختار الأساسيات اللي بتشتغل بجد، عشان روتينك يفضل بسيط ولمعتك تفضل حقيقية.',
   'image','/images/welcome-club.webp','cta_en','Our story','cta_ar','حكايتنا','cta_link','/about',
   'stickers_en', jsonb_build_array('real skin','zero pressure','made for egypt'),
   'stickers_ar', jsonb_build_array('بشرة حقيقية','من غير ضغط','معمول لمصر')), 4),
('promo_banner',null,null,null,null,'{}'::jsonb, 5),
('why_us','Why the club?','ليه الكلوب؟',null,null,
 jsonb_build_object('items', jsonb_build_array(
   jsonb_build_object('icon','sparkles','title_en','Carefully picked','title_ar','مختارة بعناية','text_en','Only the essentials your skin actually needs.','text_ar','بس الأساسيات اللي بشرتك محتاجاها فعلًا.'),
   jsonb_build_object('icon','shopping-bag','title_en','Easy shopping','title_ar','تسوّق سهل','text_en','Checkout in under a minute — no account needed.','text_ar','اطلبي في أقل من دقيقة — من غير حساب.'),
   jsonb_build_object('icon','truck','title_en','Delivered to you','title_ar','بيوصلك لحد عندك','text_en','Shipping to every governorate in Egypt.','text_ar','شحن لكل محافظات مصر.'),
   jsonb_build_object('icon','shield-check','title_en','Secure payment','title_ar','دفع آمن','text_en','Pay online securely or cash on delivery.','text_ar','ادفعي أونلاين بأمان أو كاش عند الاستلام.'))), 6),
('reviews','Lovely words','كلام حلو',null,null, jsonb_build_object('limit',6), 7),
('instagram','Join the club on Instagram','انضمي للكلوب على إنستجرام','@lovelygirl.club','@lovelygirl.club','{}'::jsonb, 8),
('newsletter','Get on the list ✿','انضمي للّيستة ✿',
 'Early access to drops, glow tips and members-only offers.','أول من تعرف بالجديد، نصايح للبشرة وعروض للأعضاء بس.','{}'::jsonb, 9);

insert into public.banners (placement, title_en, title_ar, subtitle_en, subtitle_ar, cta_en, cta_ar, link, image_desktop, image_mobile, sort_order) values
('promo','The Glow Trio','ثلاثي اللمعة','Toner + cleanser + moisturizer. Your whole routine, sorted.','تونر + غسول + مرطب. روتينك كله في مكان واحد.',
 'Build your trio','كوّني الثلاثي','/shop','/seed/promo.svg','/seed/promo.svg',1);

insert into public.instagram_posts (image_url, link, sort_order)
select '/seed/insta-' || n || '.svg', 'https://www.instagram.com/lovelygirl.club', n from generate_series(1, 6) n;

-- ---------- pages ----------
insert into public.content_pages (slug, title_en, title_ar, body_en, body_ar) values
('about','About Lovely Girl','عن لافلي جيرل',
 E'## Hi, lovely 💋\n\nLovely Girl is an Egyptian skincare club for girls who want a routine that is simple, honest and actually fun.\n\nWe focus on three steps that matter most — **cleanse, tone, moisturize** — and pick products that feel good, work hard and fit real life.\n\n## What we believe\n\n- Skincare is self-care, not pressure.\n- Every skin type deserves a glow.\n- Less hype, more results.',
 E'## أهلاً يا لافلي 💋\n\nلافلي جيرل هو كلوب سكين كير مصري لكل بنت عايزة روتين بسيط وصريح وممتع فعلًا.\n\nبنركّز على أهم ٣ خطوات — **غسول، تونر، مرطب** — وبنختار منتجات إحساسها حلو وبتشتغل بجد وتناسب الحياة الحقيقية.\n\n## بنؤمن بإيه\n\n- السكين كير اهتمام بنفسك، مش ضغط.\n- كل نوع بشرة يستاهل يلمع.\n- كلام أقل، نتايج أكتر.'),
('contact','Contact us','تواصلي معانا',
 E'We would love to hear from you! The fastest way to reach us is WhatsApp — we usually reply within a few hours.',
 E'نحب نسمع منك! أسرع طريقة توصلي لنا هي واتساب — غالبًا بنرد في خلال ساعات قليلة.'),
('privacy','Privacy Policy','سياسة الخصوصية',
 E'## Your data\n\nWe collect only what we need to deliver your order: your name, phone number, address and order details. We never sell your data.\n\n## Payments\n\nOnline payments are processed by Paymob. We never see or store your card details.\n\n## Contact\n\nFor any privacy request, message us on WhatsApp or by email.',
 E'## بياناتك\n\nبنجمع بس اللي محتاجينه عشان نوصّل طلبك: اسمك، رقم موبايلك، عنوانك وتفاصيل الطلب. عمرنا ما بنبيع بياناتك.\n\n## الدفع\n\nالدفع الأونلاين بيتم عن طريق Paymob. إحنا مش بنشوف ولا بنحتفظ ببيانات الكارت.\n\n## التواصل\n\nلأي طلب خاص بالخصوصية، كلّمينا واتساب أو إيميل.'),
('terms','Terms & Conditions','الشروط والأحكام',
 E'By placing an order you agree to provide accurate delivery information. Prices are in Egyptian Pounds (EGP) and may change without notice; the price confirmed at checkout is final for your order. We may cancel orders that cannot be verified.',
 E'بطلبك بتوافقي إنك تدي بيانات توصيل صحيحة. الأسعار بالجنيه المصري وممكن تتغير من غير إشعار؛ السعر اللي بيتأكد وقت الطلب هو النهائي لطلبك. من حقنا نلغي الطلبات اللي مش بنقدر نأكدها.'),
('shipping-returns','Shipping & Returns','الشحن والاسترجاع',
 E'## Shipping\n\nWe deliver to all governorates in Egypt. Fees and delivery times are shown at checkout based on your location.\n\n## Returns\n\nUnopened products in their original packaging can be returned within 14 days of delivery. For hygiene reasons opened products can only be returned if they arrived damaged or incorrect. Contact us on WhatsApp to start a return.',
 E'## الشحن\n\nبنوصّل لكل محافظات مصر. مصاريف الشحن ومدة التوصيل بتظهر وقت الطلب حسب مكانك.\n\n## الاسترجاع\n\nالمنتجات المقفولة في علبتها الأصلية ممكن ترجع خلال ١٤ يوم من الاستلام. لأسباب صحية المنتجات المفتوحة بترجع بس لو وصلت تالفة أو غلط. كلّمينا واتساب عشان نبدأ الاسترجاع.');

insert into public.faqs (question_en, question_ar, answer_en, answer_ar, sort_order) values
('Do I need an account to order?','محتاجة أعمل حساب عشان أطلب؟','Nope! Checkout as a guest with just your name, phone and address.','لأ خالص! اطلبي كضيفة باسمك ورقمك وعنوانك بس.',1),
('How long does delivery take?','التوصيل بياخد قد إيه؟','Usually 1–2 business days in Cairo & Giza and 2–7 days elsewhere. You will see the estimate at checkout.','غالبًا ١–٢ يوم عمل في القاهرة والجيزة و٢–٧ أيام في باقي المحافظات. هتشوفي المدة وقت الطلب.',2),
('Which payment methods do you accept?','بتقبلوا طرق دفع إيه؟','Cash on delivery and secure online payment through Paymob (cards, wallets and more).','الدفع عند الاستلام والدفع الأونلاين الآمن عن طريق Paymob (كروت ومحافظ وأكتر).',3),
('Which products are right for my skin?','أنهي منتجات مناسبة لبشرتي؟','Every product page lists suitable skin types. Still unsure? Message us on WhatsApp and we will help you build your routine.','كل صفحة منتج فيها أنواع البشرة المناسبة. لسه محتارة؟ كلّمينا واتساب ونساعدك تعملي روتينك.',4),
('Can I return a product?','ممكن أرجّع منتج؟','Yes — unopened products can be returned within 14 days. See our Shipping & Returns page for details.','أيوه — المنتجات المقفولة ممكن ترجع خلال ١٤ يوم. شوفي صفحة الشحن والاسترجاع للتفاصيل.',5);

-- sample coupon (inactive until you enable it in /admin → Coupons)
insert into public.coupons (code, description, discount_type, value, min_order_amount, max_discount, per_customer_limit, is_active)
values ('WELCOME10', 'Welcome offer — 10% off first order', 'percent', 10, 300, 150, 1, false);
