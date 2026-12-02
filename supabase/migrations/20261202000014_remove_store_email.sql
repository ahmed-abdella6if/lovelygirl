-- No public store email: the placeholder address is removed. The footer, Contact page and invoices hide the email when it is empty.
update public.website_settings set value = value - 'email'
 where key in ('contact', 'general') and value->>'email' = 'hello@lovelygirlclub.com';
