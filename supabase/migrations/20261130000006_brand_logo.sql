-- Use the real Lovely Girl logo + generated favicon/share image
update public.website_settings
   set value = value || '{"logo_url":"/brand/logo.webp","favicon_url":"/brand/favicon-48.png"}'::jsonb
 where key = 'general' and (value->>'logo_url' is null or value->>'logo_url' like '/brand/%');
update public.website_settings
   set value = value || '{"og_image":"/brand/og.jpg"}'::jsonb
 where key = 'seo' and coalesce(value->>'og_image','') in ('', '/brand/og.png');
