-- Announcement bar: the free-shipping part now reads the live threshold from shipping_settings
-- ({threshold} placeholder) and is hidden by the storefront while free shipping is disabled.
update public.website_settings
   set value = value || '{"text_en":"Free shipping on orders over {threshold} ✿ Cash on delivery available","text_ar":"شحن مجاني للطلبات فوق {threshold} ✿ الدفع عند الاستلام متاح"}'::jsonb
 where key = 'announcement'
   and value->>'text_en' = 'Free shipping on orders over 1,000 EGP ✿ Cash on delivery available';
