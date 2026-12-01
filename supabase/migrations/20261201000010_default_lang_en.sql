-- English is the default storefront language (visitors can still switch to Arabic).
update public.website_settings set value = value || '{"default_lang":"en"}'::jsonb where key = 'general';
