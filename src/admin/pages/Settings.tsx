import { useStore } from '@/lib/store';
import { PageHeader, SettingsForm, useL } from '../ui';
import { useI18n } from '@/lib/i18n';

export default function SettingsPage() {
  const { t } = useI18n();
  const L = useL();
  const { reload } = useStore();
  return (
    <div className="space-y-8">
      <PageHeader title={t('a.settings')} />
      <SettingsForm settingKey="general" onSaved={reload} title={L('Store', 'المتجر')} fields={[
        { key: 'store_name', label: L('Store name', 'اسم المتجر'), type: 'bi' },
        { key: 'email', label: L('Store email', 'إيميل المتجر'), type: 'email' },
        { key: 'phone', label: L('Phone', 'الموبايل'), type: 'text', dir: 'ltr' },
        { key: 'whatsapp', label: 'WhatsApp', type: 'text', dir: 'ltr' },
        { key: 'currency', label: L('Currency', 'العملة'), type: 'select', options: [{ value: 'EGP', label: 'EGP — Egyptian Pound' }] },
        { key: 'default_lang', label: L('Default language', 'اللغة الافتراضية'), type: 'select', options: [{ value: 'ar', label: 'العربية' }, { value: 'en', label: 'English' }] },
        { key: 'low_stock_threshold', label: L('Low-stock alert at', 'تنبيه المخزون القليل عند'), type: 'number' },
        { key: 'logo_url', label: L('Logo', 'اللوجو'), type: 'image' },
        { key: 'favicon_url', label: L('Favicon', 'أيقونة المتصفح'), type: 'image' },
      ]} />
      <SettingsForm settingKey="general" onSaved={reload} title={L('Availability', 'الإتاحة')}
        sub={L('Maintenance mode hides the store from visitors (admins still see it). Closing orders keeps the store browsable but disables checkout.', 'وضع الصيانة بيخفي المتجر عن الزوار (المشرفين بيشوفوه). قفل الطلبات بيخلي المتجر يتشاف بس من غير طلب.')}
        fields={[
          { key: 'store_open', label: L('Accept orders', 'استقبال الطلبات'), type: 'bool' },
          { key: 'maintenance_mode', label: L('Maintenance mode', 'وضع الصيانة'), type: 'bool' },
          { key: 'maintenance_message', label: L('Maintenance message', 'رسالة الصيانة'), type: 'bi' },
        ]} />
      <SettingsForm settingKey="general" onSaved={reload} title={L('Tax', 'الضريبة')}
        sub={L('If prices already include VAT keep "Prices include tax" on — nothing is added at checkout.', 'لو الأسعار شاملة الضريبة سيبي "الأسعار شاملة الضريبة" مفعّل — مش هيتضاف حاجة وقت الطلب.')}
        fields={[
          { key: 'tax_enabled', label: L('Enable tax', 'تفعيل الضريبة'), type: 'bool' },
          { key: 'tax_inclusive', label: L('Prices include tax', 'الأسعار شاملة الضريبة'), type: 'bool' },
          { key: 'tax_rate', label: L('Tax rate %', 'نسبة الضريبة ٪'), type: 'number' },
        ]} />
      <SettingsForm settingKey="seo" onSaved={reload} title="SEO" fields={[
        { key: 'meta_title', label: L('Default meta title', 'العنوان الافتراضي'), type: 'bi' },
        { key: 'meta_description', label: L('Default meta description', 'الوصف الافتراضي'), type: 'bi', multiline: true },
        { key: 'og_image', label: L('Social sharing image (1200×630 JPG/PNG)', 'صورة المشاركة (1200×630)'), type: 'image' },
      ]} />
    </div>
  );
}
