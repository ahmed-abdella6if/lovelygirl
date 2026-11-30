import { useCallback, useEffect, useState } from 'react';
import { ChevronDown, Loader2, Plus, Save, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
import { useI18n } from '@/lib/i18n';
import { money } from '@/lib/format';
import { FormGrid, Modal, PageHeader, Toggle, useL, type FieldDef } from '../ui';

export default function Shipping() {
  const { t, lang } = useI18n();
  const L = useL();
  const [settings, setSettings] = useState<any>(null);
  const [govs, setGovs] = useState<any[] | null>(null);
  const [areas, setAreas] = useState<any[]>([]);
  const [open, setOpen] = useState<string | null>(null);
  const [edit, setEdit] = useState<{ table: 'shipping_governorates' | 'shipping_areas'; row: any } | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const [s, g, a] = await Promise.all([
      supabase.from('shipping_settings').select('*').eq('id', 1).single(),
      supabase.from('shipping_governorates').select('*').order('sort_order'),
      supabase.from('shipping_areas').select('*').order('sort_order'),
    ]);
    setSettings(s.data); setGovs(g.data ?? []); setAreas(a.data ?? []);
  }, []);
  useEffect(() => { load(); }, [load]);

  const saveSettings = async () => {
    setBusy(true);
    const { id, updated_at, ...rest } = settings; void updated_at;
    const { error } = await supabase.from('shipping_settings').update(rest).eq('id', id);
    setBusy(false);
    if (error) toast.error(error.message); else toast.success(t('a.saved'));
  };
  const quick = async (table: string, id: string, patch: any) => {
    const { error } = await supabase.from(table).update(patch).eq('id', id);
    if (error) toast.error(error.message); else load();
  };
  const saveRow = async () => {
    if (!edit) return;
    setBusy(true);
    const { id, created_at, updated_at, ...rest } = edit.row; void created_at; void updated_at;
    if (edit.table === 'shipping_areas' && (rest.fee === '' || rest.fee === undefined)) rest.fee = null;
    const r = id ? await supabase.from(edit.table).update(rest).eq('id', id) : await supabase.from(edit.table).insert(rest);
    setBusy(false);
    if (r.error) { toast.error(r.error.message); return; }
    setEdit(null); load();
  };
  const del = async (table: string, id: string) => {
    if (!confirm(t('a.confirmDelete'))) return;
    const { error } = await supabase.from(table).delete().eq('id', id);
    if (error) toast.error(error.message); else load();
  };

  const govFields: FieldDef[] = [
    { key: 'name', label: L('Governorate', 'المحافظة'), type: 'bi', required: true },
    { key: 'fee', label: L('Shipping fee (EGP)', 'مصاريف الشحن'), type: 'number', required: true },
    { key: 'sort_order', label: t('a.sortOrder'), type: 'number' },
    { key: 'estimate', label: L('Delivery estimate', 'مدة التوصيل'), type: 'bi' },
    { key: 'is_active', label: L('Deliver here', 'بنوصّل هنا'), type: 'bool' },
  ];
  const areaFields: FieldDef[] = [
    { key: 'name', label: L('City / area', 'المدينة / المنطقة'), type: 'bi', required: true },
    { key: 'fee', label: L('Special fee (empty = governorate fee)', 'سعر خاص (فاضي = سعر المحافظة)'), type: 'number' },
    { key: 'sort_order', label: t('a.sortOrder'), type: 'number' },
    { key: 'estimate', label: L('Delivery estimate (optional)', 'مدة التوصيل (اختياري)'), type: 'bi' },
    { key: 'is_active', label: L('Deliver here', 'بنوصّل هنا'), type: 'bool' },
  ];

  return (
    <div>
      <PageHeader title={t('a.shipping')} sub={L('Fees are calculated on the server from these settings for every order. Areas are optional: governorates without areas ask the customer to type their city.', 'الأسعار بتتحسب على السيرفر من الإعدادات دي مع كل طلب. المناطق اختيارية: المحافظات اللي ملهاش مناطق بتطلب من العميلة تكتب مدينتها.')} />
      {settings && (
        <section className="a-card mb-6 p-6">
          <h2 className="mb-4 font-bold">{L('General shipping', 'إعدادات عامة')}</h2>
          <FormGrid values={settings} setValue={(k, v) => setSettings((s: any) => ({ ...s, [k]: v }))} fields={[
            { key: 'free_shipping_enabled', label: L('Enable free shipping over a threshold', 'تفعيل الشحن المجاني فوق مبلغ معين'), type: 'bool', full: true },
            { key: 'free_shipping_threshold', label: L('Free shipping threshold (EGP, after discounts)', 'حد الشحن المجاني (بعد الخصم)'), type: 'number' },
            { key: 'default_fee', label: L('Default fee (reference for new governorates)', 'السعر الافتراضي (مرجع للمحافظات الجديدة)'), type: 'number' },
            { key: 'default_estimate', label: L('Default delivery estimate', 'مدة التوصيل الافتراضية'), type: 'bi' },
          ]} />
          <div className="mt-4 flex justify-end"><button onClick={saveSettings} disabled={busy} className="a-btn-primary"><Save className="h-4 w-4" />{t('a.save')}</button></div>
        </section>
      )}
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-bold">{L('Governorates & areas', 'المحافظات والمناطق')}</h2>
        <button className="a-btn-primary" onClick={() => setEdit({ table: 'shipping_governorates', row: { is_active: true, fee: settings?.default_fee ?? 60, sort_order: (govs?.length ?? 0) + 1 } })}><Plus className="h-4 w-4" />{L('Add governorate', 'إضافة محافظة')}</button>
      </div>
      <div className="a-card divide-y divide-slate-100">
        {!govs ? <Loader2 className="m-6 mx-auto h-5 w-5 animate-spin text-slate-400" /> : govs.map((g) => {
          const ga = areas.filter((a) => a.governorate_id === g.id);
          return (
            <div key={g.id}>
              <div className="flex flex-wrap items-center gap-3 px-4 py-3">
                <button onClick={() => setOpen(open === g.id ? null : g.id)} className="flex min-w-0 flex-1 items-center gap-2 text-start">
                  <ChevronDown className={`h-4 w-4 shrink-0 text-slate-400 transition ${open === g.id ? '' : '-rotate-90 rtl:rotate-90'}`} />
                  <span className="font-medium">{lang === 'ar' ? g.name_ar : g.name_en}</span>
                  <span className="text-xs text-slate-400">{ga.length ? `${ga.length} ${L('areas', 'منطقة')}` : ''}</span>
                </button>
                <span className="text-xs text-slate-500">{lang === 'ar' ? g.estimate_ar : g.estimate_en}</span>
                <label className="flex items-center gap-1 text-sm">
                  <input type="number" className="a-input w-24 !py-1" defaultValue={g.fee} onBlur={(e) => Number(e.target.value) !== Number(g.fee) && quick('shipping_governorates', g.id, { fee: Number(e.target.value) })} aria-label="fee" />
                  <span className="text-xs text-slate-400">EGP</span>
                </label>
                <Toggle checked={g.is_active} onChange={(v) => quick('shipping_governorates', g.id, { is_active: v })} />
                <button className="a-btn-ghost !px-2 !py-1 text-xs" onClick={() => setEdit({ table: 'shipping_governorates', row: { ...g } })}>{t('a.edit')}</button>
                <button className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600" onClick={() => del('shipping_governorates', g.id)} aria-label={t('a.delete')}><Trash2 className="h-4 w-4" /></button>
              </div>
              {open === g.id && (
                <div className="bg-slate-50/70 px-4 pb-4 ps-10">
                  {ga.map((a) => (
                    <div key={a.id} className="flex flex-wrap items-center gap-3 border-b border-slate-200/70 py-2 text-sm">
                      <span className="flex-1">{lang === 'ar' ? a.name_ar : a.name_en}</span>
                      <span className="text-xs text-slate-500">{a.fee === null ? `${L('Inherits', 'سعر المحافظة')} ${money(g.fee, lang)}` : money(a.fee, lang)}</span>
                      <Toggle checked={a.is_active} onChange={(v) => quick('shipping_areas', a.id, { is_active: v })} />
                      <button className="a-btn-ghost !px-2 !py-1 text-xs" onClick={() => setEdit({ table: 'shipping_areas', row: { ...a } })}>{t('a.edit')}</button>
                      <button className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600" onClick={() => del('shipping_areas', a.id)} aria-label={t('a.delete')}><Trash2 className="h-4 w-4" /></button>
                    </div>
                  ))}
                  <button className="a-btn-ghost mt-3 !py-1.5 text-xs" onClick={() => setEdit({ table: 'shipping_areas', row: { governorate_id: g.id, is_active: true, fee: null, sort_order: ga.length + 1 } })}><Plus className="h-3.5 w-3.5" />{L('Add area', 'إضافة منطقة')}</button>
                </div>
              )}
            </div>
          );
        })}
      </div>
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.row.id ? t('a.edit') : t('a.add')}>
        {edit && (
          <form onSubmit={(e) => { e.preventDefault(); saveRow(); }}>
            <FormGrid fields={edit.table === 'shipping_areas' ? areaFields : govFields} values={edit.row} setValue={(k, v) => setEdit((x) => ({ ...x!, row: { ...x!.row, [k]: v } }))} />
            <div className="mt-6 flex justify-end gap-2"><button type="button" className="a-btn-ghost" onClick={() => setEdit(null)}>{t('a.cancel')}</button><button className="a-btn-primary" disabled={busy}>{t('a.save')}</button></div>
          </form>
        )}
      </Modal>
    </div>
  );
}
