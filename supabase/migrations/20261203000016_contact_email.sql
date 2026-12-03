-- Store contact email (footer, Contact page, invoices).
update public.website_settings set value = value || '{"email":"lgclub2026@gmail.com"}'::jsonb where key = 'contact';
