-- Real Lovely Girl product line (from "Lovely Girl – Product Information & Active Ingredients").
-- Replaces the placeholder catalog. Prices: 100 EGP each. Stock starts at 100 (adjust in Admin → Products).

-- 1) remove placeholder products (none has orders; images, categories, variants and reviews cascade)
delete from public.products
 where slug not in ('facial-gel-cleanser', 'facial-spray-toner', 'ceramide-gel-moisturizer');

-- 2) products
insert into public.products (slug, sku, name_en, name_ar, short_desc_en, short_desc_ar, description_en, description_ar,
  benefits_en, benefits_ar, ingredients_en, ingredients_ar, how_to_use_en, how_to_use_ar, details_en, details_ar,
  skin_types, size_label, badge_en, badge_ar, price, stock, is_active, is_featured, is_best_seller, sort_order,
  meta_title, meta_description)
values
(
  'facial-gel-cleanser', 'LG-CLN-200',
  'Facial Gel Cleanser', 'غسول الوجه',
  'Oil? Check. Pores? Reset. A daily gel cleanser with Salicylic Acid + Zinc PCA for oily & combination skin.',
  'زيوت؟ تمام. مسام؟ اتظبطت. غسول جل يومي بحمض الساليسيليك وزنك PCA للبشرة الدهنية والمختلطة.',
  E'Daily cleansing, oil care & pore care.\n\nA rinse-off gel cleanser that helps clean the skin of dirt, impurities and excess oil, cares for pores and gently exfoliates dead skin cells — while helping keep skin hydrated and comfortable.\n\nA little love in every cleanse.',
  E'تنظيف يومي، عناية بالدهون والمسام.\n\nغسول يومي يساعد على تنظيف البشرة من الأوساخ والشوائب والدهون الزائدة، مع العناية بالمسام وتقشير خلايا الجلد الميتة بلطف، مع المساعدة على الحفاظ على ترطيب البشرة وراحتها.\n\nشوية حب في كل غسلة.',
  E'Salicylic Acid (BHA): helps exfoliate dead skin cells and reduce pore buildup and clogged pores\nZinc PCA: helps care for excess sebum and keeps skin feeling fresh and balanced\nNiacinamide (Vitamin B3): supports the skin barrier and helps improve the look of uneven skin tone\nTea Tree Oil: skin-conditioning care for blemish-prone skin, with a refreshing touch\nGlycerin & Propanediol: help attract moisture and maintain skin hydration',
  E'حمض الساليسيليك (BHA): يساعد على تقشير خلايا الجلد الميتة وتقليل تراكم الشوائب وانسداد المسام\nزنك PCA: يساعد على العناية بالدهون الزائدة ويحافظ على إحساس البشرة بالانتعاش والتوازن\nالنياسيناميد (فيتامين B3): يدعم حاجز البشرة ويساعد على تحسين مظهر البشرة غير الموحدة اللون\nزيت شجرة الشاي: عناية وترطيب للبشرة المعرضة للحبوب، مع لمسة منعشة\nالجليسرين والبروبانديول: يساعدان على جذب الرطوبة والحفاظ على ترطيب البشرة',
  E'Hero ingredients: Salicylic Acid + Zinc PCA\nSupporting ingredients: Niacinamide + Tea Tree Oil\n\nFull ingredient list (INCI):\nAqua (Water), Cocamidopropyl Betaine, Sodium Cocoyl Glutamate, Glycerin, Niacinamide, Propanediol, Salicylic Acid, Zinc PCA, Melaleuca Alternifolia (Tea Tree) Leaf Oil, PEG-40 Hydrogenated Castor Oil, Hydroxyethylcellulose, Phenoxyethanol, Ethylhexylglycerin, Citric Acid.',
  E'المكونات الأساسية: حمض الساليسيليك + زنك PCA\nمكونات داعمة: النياسيناميد + زيت شجرة الشاي\n\nقائمة المكونات الكاملة (INCI):\nAqua (Water), Cocamidopropyl Betaine, Sodium Cocoyl Glutamate, Glycerin, Niacinamide, Propanediol, Salicylic Acid, Zinc PCA, Melaleuca Alternifolia (Tea Tree) Leaf Oil, PEG-40 Hydrogenated Castor Oil, Hydroxyethylcellulose, Phenoxyethanol, Ethylhexylglycerin, Citric Acid.',
  E'Wet your face with water.\nApply the cleanser and massage gently.\nRinse thoroughly with water.',
  E'بلّلي وشك بالمية.\nحطي الغسول ودلّكي بلطف.\nاشطفي كويس بالمية.',
  E'Type: Rinse-off facial cleanser\nSkin type: Oily & combination\nSize: 200 ml\n\nCautions: For external use only. Avoid direct contact with eyes; in case of contact, rinse thoroughly with water. Discontinue use if irritation occurs. Keep out of reach of children.',
  E'النوع: غسول للوجه يُشطف بالماء\nنوع البشرة: دهنية ومختلطة\nالحجم: ٢٠٠ مل\n\nتحذيرات: للاستخدام الخارجي فقط. تجنبي ملامسة العين مباشرة، وفي حالة الملامسة اشطفيها جيدًا بالماء. أوقفي الاستخدام في حالة حدوث تهيج. يُحفظ بعيدًا عن متناول الأطفال.',
  array['oily','combination'], '200 ml', 'Salicylic Acid + Zinc PCA', 'ساليسيليك + زنك PCA',
  100, 100, true, true, true, 1,
  null,
  'Daily gel cleanser for oily & combination skin with Salicylic Acid, Zinc PCA, Niacinamide and Tea Tree Oil. 200 ml.'
),
(
  'facial-spray-toner', 'LG-TNR-200',
  'Facial Spray Toner', 'تونر الوجه',
  'Less oil. Fresher skin. A leave-on spray toner with Matcha + Niacinamide for oily & combination skin.',
  'دهون أقل. بشرة أنعش. تونر سبراي بالماتشا والنياسيناميد للبشرة الدهنية والمختلطة.',
  E'Oil control, pore care & skin refreshment.\n\nA daily leave-on spray toner that helps care for excess oil and pores and gently exfoliates dead skin cells — while helping hydrate and refresh the skin, leaving it feeling fresh and comfortable.\n\nA little love in every drop.',
  E'تحكم في الدهون، عناية بالمسام وانتعاش للبشرة.\n\nتونر يومي يساعد على العناية بالدهون الزائدة والمسام، وتقشير خلايا الجلد الميتة بلطف، مع المساعدة على ترطيب البشرة وإنعاشها وتركها بإحساس منعش ومريح.\n\nشوية حب في كل رشة.',
  E'Matcha (Camellia Sinensis Leaf Extract): antioxidant care that helps protect skin from environmental oxidative stress\nNiacinamide (Vitamin B3): supports the skin barrier and a healthy-looking, more even complexion\nSalicylic Acid (BHA): helps exfoliate dead skin cells and reduce pore buildup\nPanthenol (Pro-Vitamin B5): helps attract and retain moisture for comfortable, soft skin\nGlycerin, Betaine & Propanediol: help moisturize and condition the skin',
  E'الماتشا (مستخلص أوراق الشاي الأخضر): عناية مضادة للأكسدة تساعد على حماية البشرة من الإجهاد التأكسدي البيئي\nالنياسيناميد (فيتامين B3): يدعم حاجز البشرة ومظهرها الصحي والموحد\nحمض الساليسيليك (BHA): يساعد على تقشير خلايا الجلد الميتة وتقليل تراكم الشوائب في المسام\nالبانثينول (بروفيتامين B5): يساعد على جذب الرطوبة والاحتفاظ بها لبشرة ناعمة ومرتاحة\nالجليسرين والبيتاين والبروبانديول: تساعد على ترطيب البشرة والعناية بها',
  E'Hero ingredients: Matcha + Niacinamide\nAlso with: Salicylic Acid + Panthenol\n\nFull ingredient list (INCI):\nAqua (Water), Propanediol, Niacinamide, Glycerin, Betaine, Panthenol, Salicylic Acid, Camellia Sinensis Leaf Extract, Phenoxyethanol, Ethylhexylglycerin, Sodium Hydroxide.',
  E'المكونات الأساسية: الماتشا + النياسيناميد\nوكمان: حمض الساليسيليك + البانثينول\n\nقائمة المكونات الكاملة (INCI):\nAqua (Water), Propanediol, Niacinamide, Glycerin, Betaine, Panthenol, Salicylic Acid, Camellia Sinensis Leaf Extract, Phenoxyethanol, Ethylhexylglycerin, Sodium Hydroxide.',
  E'Start with a clean face.\nClose your eyes and spray over your face and neck.\nLet it absorb. No rinsing needed!',
  E'ابدئي بوش نضيف.\nغمّضي عينيكي ورشّي على وشك ورقبتك.\nسيبيه يتشرب. مش محتاج شطف!',
  E'Type: Leave-on facial spray toner\nSkin type: Oily & combination\nSize: 200 ml\n\nCautions: For external use only. Avoid direct contact with eyes. Keep out of reach of children. Discontinue use if irritation occurs.',
  E'النوع: تونر سبراي للوجه بدون شطف\nنوع البشرة: دهنية ومختلطة\nالحجم: ٢٠٠ مل\n\nتحذيرات: للاستخدام الخارجي فقط. تجنبي ملامسة العين مباشرة. يُحفظ بعيدًا عن متناول الأطفال. أوقفي الاستخدام في حالة حدوث تهيج.',
  array['oily','combination'], '200 ml', 'Matcha + Niacinamide', 'ماتشا + نياسيناميد',
  100, 100, true, true, true, 2,
  null,
  'Leave-on spray toner for oily & combination skin with Matcha, Niacinamide, Salicylic Acid and Panthenol. 200 ml.'
),
(
  'ceramide-gel-moisturizer', 'LG-MST-50',
  'Ceramide Gel Moisturizer', 'جل مرطب بالسيراميد',
  'Barrier boost. Hydration locked. A gel moisturizer with 3 Ceramides + Niacinamide for oily & combination skin.',
  'حاجز أقوى. ترطيب متقفل عليه. جل مرطب بـ٣ سيراميدات والنياسيناميد للبشرة الدهنية والمختلطة.',
  E'Hydration & skin barrier care.\n\nA gel moisturizer that helps hydrate the skin and keep it moisturized, and supports the skin''s natural barrier with 3 Ceramides and Niacinamide — with Squalane and Hyaluronic Acid to help leave skin feeling soft, smooth and comfortable.\n\nA little love in every layer.',
  E'ترطيب وعناية بحاجز البشرة.\n\nجل مرطب يساعد على ترطيب البشرة والحفاظ على رطوبتها، ويدعم حاجز البشرة الطبيعي بفضل السيراميدات الثلاثة والنياسيناميد، مع السكوالان وحمض الهيالورونيك للمساعدة على منح البشرة ملمسًا ناعمًا ومريحًا.\n\nشوية حب في كل طبقة.',
  E'3 Ceramides (NP, AP, EOP): help support the skin''s natural protective barrier and maintain moisture\nNiacinamide (Vitamin B3): supports the skin barrier and helps improve the look of uneven skin tone\nSqualane: softens and smooths the skin and helps reduce moisture loss\nHyaluronic Acid: helps attract and retain moisture for plump, smooth-feeling skin\nPanthenol, Cholesterol & Phytosphingosine: moisturize, condition and support barrier care',
  E'٣ سيراميدات (NP وAP وEOP): تساعد على دعم الحاجز الواقي الطبيعي للبشرة والحفاظ على رطوبتها\nالنياسيناميد (فيتامين B3): يدعم حاجز البشرة ويساعد على تحسين مظهر البشرة غير الموحدة اللون\nالسكوالان: ينعّم البشرة ويساعد على تقليل فقدان الرطوبة\nحمض الهيالورونيك: يساعد على جذب الرطوبة والاحتفاظ بها لبشرة ممتلئة وناعمة الملمس\nالبانثينول والكوليسترول والفايتوسفينجوزين: ترطيب وعناية ودعم لحاجز البشرة',
  E'Hero ingredients: 3 Ceramides + Niacinamide\nSupporting ingredients: Squalane + Hyaluronic Acid\n\nFull ingredient list (INCI):\nAqua (Water), Glycerin, Propanediol, Niacinamide, C12-15 Alkyl Benzoate, Panthenol, Squalane, Glyceryl Stearate, PEG-100 Stearate, Cetearyl Alcohol, Ceramide NP, Ceramide AP, Ceramide EOP, Cholesterol, Phytosphingosine, Sodium Hyaluronate, Sodium Lauroyl Lactylate, Carbomer, Xanthan Gum, Phenoxyethanol, Ethylhexylglycerin, Sodium Hydroxide.',
  E'المكونات الأساسية: ٣ سيراميدات + النياسيناميد\nمكونات داعمة: السكوالان + حمض الهيالورونيك\n\nقائمة المكونات الكاملة (INCI):\nAqua (Water), Glycerin, Propanediol, Niacinamide, C12-15 Alkyl Benzoate, Panthenol, Squalane, Glyceryl Stearate, PEG-100 Stearate, Cetearyl Alcohol, Ceramide NP, Ceramide AP, Ceramide EOP, Cholesterol, Phytosphingosine, Sodium Hyaluronate, Sodium Lauroyl Lactylate, Carbomer, Xanthan Gum, Phenoxyethanol, Ethylhexylglycerin, Sodium Hydroxide.',
  E'Apply to clean, dry skin.\nTake a small amount and spread over the face and neck.\nGently massage until fully absorbed.',
  E'استخدميه على بشرة نضيفة وناشفة.\nخدي كمية صغيرة ووزّعيها على وشك ورقبتك.\nدلّكي بلطف لحد ما يتشرب خالص.',
  E'Type: Facial gel moisturizer\nSkin type: Oily & combination\nSize: 50 g\n\nCautions: For external use only. Avoid direct contact with eyes. Keep out of reach of children. Discontinue use if irritation occurs.',
  E'النوع: جل مرطب للوجه\nنوع البشرة: دهنية ومختلطة\nالحجم: ٥٠ جم\n\nتحذيرات: للاستخدام الخارجي فقط. تجنبي ملامسة العين مباشرة. يُحفظ بعيدًا عن متناول الأطفال. أوقفي الاستخدام في حالة حدوث تهيج.',
  array['oily','combination'], '50 g', '3 Ceramides + Niacinamide', '٣ سيراميدات + نياسيناميد',
  100, 100, true, true, true, 3,
  null,
  'Gel moisturizer for oily & combination skin with 3 Ceramides, Niacinamide, Squalane and Hyaluronic Acid. 50 g.'
)
on conflict (slug) do nothing;

-- 3) photos: packshot first, the group photo second (shown on hover in the shop)
insert into public.product_images (product_id, url, alt_en, alt_ar, sort_order)
select p.id, x.url, x.alt_en, x.alt_ar, x.sort_order
  from public.products p
  join (values
    ('facial-gel-cleanser', '/products/facial-gel-cleanser.webp', 'Lovely Girl Facial Gel Cleanser 200 ml', 'غسول الوجه لافلي جيرل ٢٠٠ مل', 0),
    ('facial-gel-cleanser', '/images/welcome-club.webp', 'Lovely Girl cleanser, toner and moisturizer', 'غسول وتونر ومرطب لافلي جيرل', 1),
    ('facial-spray-toner', '/products/facial-spray-toner.webp', 'Lovely Girl Facial Spray Toner 200 ml', 'تونر الوجه لافلي جيرل ٢٠٠ مل', 0),
    ('facial-spray-toner', '/images/welcome-club.webp', 'Lovely Girl cleanser, toner and moisturizer', 'غسول وتونر ومرطب لافلي جيرل', 1),
    ('ceramide-gel-moisturizer', '/products/ceramide-gel-moisturizer.webp', 'Lovely Girl Ceramide Gel Moisturizer 50 g', 'جل مرطب بالسيراميد لافلي جيرل ٥٠ جم', 0),
    ('ceramide-gel-moisturizer', '/images/welcome-club.webp', 'Lovely Girl cleanser, toner and moisturizer', 'غسول وتونر ومرطب لافلي جيرل', 1)
  ) as x(slug, url, alt_en, alt_ar, sort_order) on x.slug = p.slug
 where not exists (select 1 from public.product_images i where i.product_id = p.id);

-- 4) categories
insert into public.product_categories (product_id, category_id)
select p.id, c.id
  from public.products p
  join public.categories c on c.slug = case p.slug
    when 'facial-gel-cleanser' then 'cleansers'
    when 'facial-spray-toner' then 'toners'
    when 'ceramide-gel-moisturizer' then 'moisturizers' end
on conflict do nothing;
