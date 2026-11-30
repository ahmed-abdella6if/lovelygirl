import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown, ArrowUp, ImagePlus, Loader2, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import type { Session } from '@supabase/supabase-js';
import { mediaUrl, supabase } from '@/lib/supabase';
import { useI18n } from '@/lib/i18n';

// ---------- auth context ----------
export type Role = 'owner' | 'admin' | 'editor' | 'support';
export const AdminCtx = createContext<{ session: Session; role: Role; email: string }>(null as any);
export const useAdmin = () => useContext(AdminCtx);
export function can(role: Role, area: 'catalog' | 'orders' | 'settings' | 'content' | 'owner') {
  const m: Record<string, Role[]> = {
    catalog: ['owner', 'admin', 'editor'], content: ['owner', 'admin', 'editor'],
    orders: ['owner', 'admin', 'support'], settings: ['owner', 'admin'], owner: ['owner'],
  };
  return m[area].includes(role);
}

/** Inline bilingual label helper for the admin UI */
export function useL() {
  const { lang } = useI18n();
  return useCallback((en: string, ar: string) => (lang === 'ar' ? ar : en), [lang]);
}

export async function adminFetch(path: string, init: RequestInit = {}) {
  const { data } = await supabase.auth.getSession();
  const r = await fetch(path, {
    ...init,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${data.session?.access_token ?? ''}`, ...(init.headers || {}) },
  });
  const json = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(json.error || `HTTP ${r.status}`);
  return json;
}

// ---------- primitives ----------
export function PageHeader({ title, sub, actions }: { title: string; sub?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
        {sub && <p className="mt-1 text-sm text-slate-500">{sub}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Badge({ tone = 'slate', children }: { tone?: 'slate' | 'green' | 'red' | 'amber' | 'blue' | 'violet'; children: ReactNode }) {
  const c = {
    slate: 'bg-slate-100 text-slate-700', green: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    red: 'bg-red-50 text-red-700 ring-red-600/20', amber: 'bg-amber-50 text-amber-800 ring-amber-600/20',
    blue: 'bg-sky-50 text-sky-700 ring-sky-600/20', violet: 'bg-violet-50 text-violet-700 ring-violet-600/20',
  }[tone];
  return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ring-inset ring-black/5 ${c}`}>{children}</span>;
}

export const STATUS_TONE: Record<string, any> = {
  pending: 'amber', confirmed: 'blue', processing: 'violet', shipped: 'blue', delivered: 'green', cancelled: 'red', returned: 'slate',
  paid: 'green', failed: 'red', unpaid: 'slate', refunded: 'violet',
};

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700">
      <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${checked ? 'bg-brand' : 'bg-slate-300'}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? 'start-[22px]' : 'start-0.5'}`} />
      </button>
      {label}
    </label>
  );
}

export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={onClose}>
          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} onMouseDown={(e) => e.stopPropagation()}
            className={`mx-auto my-8 w-full rounded-2xl bg-white shadow-xl ${wide ? 'max-w-4xl' : 'max-w-2xl'}`}>
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h2 className="text-lg font-bold">{title}</h2>
              <button onClick={onClose} className="rounded-lg p-1.5 hover:bg-slate-100" aria-label="Close"><X className="h-5 w-5" /></button>
            </div>
            <div className="p-6">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function ImageUpload({ value, onChange, folder = 'uploads', compact }: { value?: string | null; onChange: (url: string) => void; folder?: string; compact?: boolean }) {
  const { t } = useI18n();
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const upload = async (file: File) => {
    if (file.size > 5 * 1024 * 1024) { toast.error('Max 5 MB'); return; }
    setBusy(true);
    const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
    const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await supabase.storage.from('media').upload(path, file, { cacheControl: '31536000', contentType: file.type });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    onChange(supabase.storage.from('media').getPublicUrl(path).data.publicUrl);
  };
  return (
    <div className="flex items-center gap-3">
      {value ? (
        <img src={mediaUrl(value)} alt="" className={`${compact ? 'h-12 w-12' : 'h-20 w-20'} rounded-xl border border-slate-200 bg-slate-50 object-cover`} />
      ) : (
        <div className={`${compact ? 'h-12 w-12' : 'h-20 w-20'} grid place-items-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-slate-400`}><ImagePlus className="h-5 w-5" /></div>
      )}
      <div className="flex flex-col gap-1.5">
        <button type="button" disabled={busy} onClick={() => ref.current?.click()} className="a-btn-ghost !py-1.5 text-xs">
          {busy ? <><Loader2 className="h-3.5 w-3.5 animate-spin" />{t('a.uploading')}</> : t('a.upload')}
        </button>
        {value && <button type="button" onClick={() => onChange('')} className="text-start text-xs text-red-600 hover:underline">{t('a.delete')}</button>}
      </div>
      <input ref={ref} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f); e.target.value = ''; }} />
    </div>
  );
}

// ---------- schema-driven forms ----------
export type FieldDef =
  | { key: string; label: string; type: 'text' | 'textarea' | 'number' | 'color' | 'datetime' | 'url' | 'email'; required?: boolean; help?: string; full?: boolean; dir?: 'ltr' | 'rtl' }
  | { key: string; label: string; type: 'bool'; help?: string; full?: boolean }
  | { key: string; label: string; type: 'image'; help?: string; full?: boolean }
  | { key: string; label: string; type: 'select'; options: { value: string; label: string }[]; required?: boolean; help?: string; full?: boolean }
  | { key: string; label: string; type: 'multiselect'; options: { value: string; label: string }[]; help?: string; full?: boolean }
  | { key: string; label: string; type: 'bi'; multiline?: boolean; required?: boolean; help?: string; full?: boolean }
  | { key: string; label: string; type: 'tags'; options?: string[]; help?: string; full?: boolean };

function toLocalInput(v?: string | null) {
  if (!v) return '';
  const d = new Date(v);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function FieldInput({ f, value, onChange, values, setValue }: {
  f: FieldDef; value: any; onChange: (v: any) => void; values: Record<string, any>; setValue: (k: string, v: any) => void;
}) {
  const { t } = useI18n();
  switch (f.type) {
    case 'bool':
      return <Toggle checked={!!value} onChange={onChange} label={f.label} />;
    case 'image':
      return <ImageUpload value={value} onChange={onChange} />;
    case 'textarea':
      return <textarea className="a-input min-h-24" value={value ?? ''} required={f.required} dir={f.dir} onChange={(e) => onChange(e.target.value)} />;
    case 'number':
      return <input type="number" step="any" className="a-input" value={value ?? ''} required={f.required} onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))} />;
    case 'color':
      return (
        <div className="flex items-center gap-2">
          <input type="color" className="h-9 w-12 cursor-pointer rounded border border-slate-300" value={value || '#DB2429'} onChange={(e) => onChange(e.target.value)} />
          <input className="a-input" dir="ltr" value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
        </div>
      );
    case 'datetime':
      return <input type="datetime-local" className="a-input" value={toLocalInput(value)} onChange={(e) => onChange(e.target.value ? new Date(e.target.value).toISOString() : null)} />;
    case 'select':
      return (
        <select className="a-input" value={value ?? ''} required={f.required} onChange={(e) => onChange(e.target.value || null)}>
          <option value="">—</option>
          {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      );
    case 'multiselect': {
      const arr: string[] = value || [];
      return (
        <div className="flex max-h-48 flex-wrap gap-1.5 overflow-y-auto rounded-xl border border-slate-200 p-2">
          {f.options.map((o) => {
            const on = arr.includes(o.value);
            return (
              <button type="button" key={o.value} onClick={() => onChange(on ? arr.filter((x) => x !== o.value) : [...arr, o.value])}
                className={`rounded-full px-3 py-1 text-xs font-semibold ${on ? 'bg-brand text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>{o.label}</button>
            );
          })}
        </div>
      );
    }
    case 'tags': {
      const arr: string[] = value || [];
      if (f.options) {
        return (
          <div className="flex flex-wrap gap-1.5">
            {f.options.map((o) => {
              const on = arr.includes(o);
              return <button type="button" key={o} onClick={() => onChange(on ? arr.filter((x) => x !== o) : [...arr, o])}
                className={`rounded-full px-3 py-1 text-xs font-semibold ${on ? 'bg-brand text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>{t(`skin.${o}`)}</button>;
            })}
          </div>
        );
      }
      return <input className="a-input" value={arr.join(', ')} onChange={(e) => onChange(e.target.value.split(',').map((x) => x.trim()).filter(Boolean))} />;
    }
    case 'bi': {
      const Comp = f.multiline ? 'textarea' : 'input';
      return (
        <div className="grid gap-2 sm:grid-cols-2">
          <div>
            <span className="mb-0.5 block text-[10px] font-bold uppercase text-slate-400">English</span>
            <Comp className={`a-input ${f.multiline ? 'min-h-24' : ''}`} dir="ltr" required={f.required} value={values[`${f.key}_en`] ?? ''} onChange={(e: any) => setValue(`${f.key}_en`, e.target.value)} />
          </div>
          <div>
            <span className="mb-0.5 block text-[10px] font-bold uppercase text-slate-400">العربية</span>
            <Comp className={`a-input ${f.multiline ? 'min-h-24' : ''}`} dir="rtl" required={f.required} value={values[`${f.key}_ar`] ?? ''} onChange={(e: any) => setValue(`${f.key}_ar`, e.target.value)} />
          </div>
        </div>
      );
    }
    default:
      return <input type={f.type === 'email' ? 'email' : f.type === 'url' ? 'text' : 'text'} className="a-input" required={(f as any).required} dir={(f as any).dir || (f.type === 'url' || f.type === 'email' ? 'ltr' : undefined)} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />;
  }
}

export function FormGrid({ fields, values, setValue }: { fields: FieldDef[]; values: Record<string, any>; setValue: (k: string, v: any) => void }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {fields.map((f) => (
        <div key={f.key} className={f.full || f.type === 'bi' || f.type === 'textarea' || f.type === 'multiselect' ? 'sm:col-span-2' : ''}>
          {f.type !== 'bool' && <label className="a-label">{f.label}</label>}
          <FieldInput f={f} value={values[f.key]} onChange={(v) => setValue(f.key, v)} values={values} setValue={setValue} />
          {f.help && <p className="mt-1 text-xs text-slate-500">{f.help}</p>}
        </div>
      ))}
    </div>
  );
}

// ---------- generic CRUD manager ----------
export interface Column<T> { label: string; render: (row: T) => ReactNode; className?: string }

export function EntityManager<T extends { id?: string; [k: string]: any }>({
  table, title, sub, fields, columns, orderBy = 'sort_order', ascending = true, defaults = {}, filter, searchKeys = [],
  idKey = 'id', sortable, transformOut, canEdit = true, extraActions, reloadKey,
}: {
  table: string; title: string; sub?: string; fields: FieldDef[]; columns: Column<T>[]; orderBy?: string; ascending?: boolean;
  defaults?: Record<string, any>; filter?: (q: any) => any; searchKeys?: string[]; idKey?: string; sortable?: boolean;
  transformOut?: (v: Record<string, any>) => Record<string, any>; canEdit?: boolean; extraActions?: (row: T, reload: () => void) => ReactNode; reloadKey?: unknown;
}) {
  const { t } = useI18n();
  const [rows, setRows] = useState<T[] | null>(null);
  const [edit, setEdit] = useState<Record<string, any> | null>(null);
  const [busy, setBusy] = useState(false);
  const [q, setQ] = useState('');

  const filterRef = useRef(filter);
  filterRef.current = filter;
  const load = useCallback(async () => {
    let query = supabase.from(table).select('*').order(orderBy, { ascending });
    if (filterRef.current) query = filterRef.current(query);
    const { data, error } = await query;
    if (error) toast.error(error.message);
    setRows((data ?? []) as T[]);
  }, [table, orderBy, ascending]);
  useEffect(() => { load(); }, [load, reloadKey]);

  const shown = useMemo(() => {
    if (!rows) return null;
    const s = q.trim().toLowerCase();
    if (!s || !searchKeys.length) return rows;
    return rows.filter((r) => searchKeys.some((k) => String(r[k] ?? '').toLowerCase().includes(s)));
  }, [rows, q, searchKeys]);

  const save = async () => {
    if (!edit) return;
    setBusy(true);
    const { [idKey]: id, created_at, updated_at, ...rest } = edit;
    void created_at; void updated_at;
    const payload = transformOut ? transformOut(rest) : rest;
    const res = id ? await supabase.from(table).update(payload).eq(idKey, id) : await supabase.from(table).insert(payload);
    setBusy(false);
    if (res.error) { toast.error(res.error.message); return; }
    toast.success(t('a.saved'));
    setEdit(null);
    load();
  };
  const del = async (row: T) => {
    if (!confirm(t('a.confirmDelete'))) return;
    const { error } = await supabase.from(table).delete().eq(idKey, row[idKey]);
    if (error) { toast.error(error.message); return; }
    load();
  };
  const move = async (i: number, dir: -1 | 1) => {
    if (!rows) return;
    const a = rows[i], b = rows[i + dir];
    if (!a || !b) return;
    const sa = Number(a.sort_order ?? i), sb = Number(b.sort_order ?? i + dir);
    await Promise.all([
      supabase.from(table).update({ sort_order: sb === sa ? sa + dir : sb }).eq(idKey, a[idKey]),
      supabase.from(table).update({ sort_order: sa }).eq(idKey, b[idKey]),
    ]);
    load();
  };

  return (
    <div>
      <PageHeader title={title} sub={sub} actions={canEdit && <button className="a-btn-primary" onClick={() => setEdit({ ...defaults })}><Plus className="h-4 w-4" />{t('a.add')}</button>} />
      {searchKeys.length > 0 && (
        <div className="mb-4 flex max-w-sm items-center gap-2 rounded-xl border border-slate-300 bg-white px-3">
          <Search className="h-4 w-4 text-slate-400" /><input className="flex-1 py-2 text-sm outline-none" placeholder={t('a.search')} value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      )}
      <div className="a-card overflow-x-auto">
        <table className="w-full min-w-[640px]">
          <thead className="border-b border-slate-200 bg-slate-50/60">
            <tr>
              {sortable && <th className="a-th w-16" />}
              {columns.map((c, i) => <th key={i} className={`a-th ${c.className || ''}`}>{c.label}</th>)}
              <th className="a-th text-end">{t('a.actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {!shown ? (
              <tr><td className="a-td" colSpan={columns.length + 2}><Loader2 className="mx-auto h-5 w-5 animate-spin text-slate-400" /></td></tr>
            ) : !shown.length ? (
              <tr><td className="a-td py-10 text-center text-slate-400" colSpan={columns.length + 2}>{t('a.noResults')}</td></tr>
            ) : shown.map((r, i) => (
              <tr key={r[idKey]} className="hover:bg-slate-50/60">
                {sortable && (
                  <td className="a-td">
                    <div className="flex gap-0.5">
                      <button disabled={i === 0 || !!q} onClick={() => move(i, -1)} className="rounded p-1 hover:bg-slate-100 disabled:opacity-20" aria-label="up"><ArrowUp className="h-3.5 w-3.5" /></button>
                      <button disabled={i === shown.length - 1 || !!q} onClick={() => move(i, 1)} className="rounded p-1 hover:bg-slate-100 disabled:opacity-20" aria-label="down"><ArrowDown className="h-3.5 w-3.5" /></button>
                    </div>
                  </td>
                )}
                {columns.map((c, j) => <td key={j} className={`a-td ${c.className || ''}`}>{c.render(r)}</td>)}
                <td className="a-td">
                  <div className="flex justify-end gap-1">
                    {extraActions?.(r, load)}
                    {canEdit && <button className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900" onClick={() => setEdit({ ...r })} aria-label={t('a.edit')}><Pencil className="h-4 w-4" /></button>}
                    {canEdit && <button className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600" onClick={() => del(r)} aria-label={t('a.delete')}><Trash2 className="h-4 w-4" /></button>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.[idKey] ? t('a.edit') : t('a.add')} wide>
        {edit && (
          <form onSubmit={(e) => { e.preventDefault(); save(); }}>
            <FormGrid fields={fields} values={edit} setValue={(k, v) => setEdit((x) => ({ ...x!, [k]: v }))} />
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" className="a-btn-ghost" onClick={() => setEdit(null)}>{t('a.cancel')}</button>
              <button className="a-btn-primary" disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}{t('a.save')}</button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}

// ---------- website_settings key editor ----------
export function SettingsForm({ settingKey, fields, title, sub, onSaved }: { settingKey: string; fields: FieldDef[]; title: string; sub?: string; onSaved?: () => void }) {
  const { t } = useI18n();
  const [v, setV] = useState<Record<string, any> | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    supabase.from('website_settings').select('value').eq('key', settingKey).maybeSingle().then(({ data }) => setV(data?.value ?? {}));
  }, [settingKey]);
  const save = async () => {
    setBusy(true);
    // merge only this form's fields into the latest stored value (several forms can share one key)
    const keys = fields.flatMap((f) => (f.type === 'bi' ? [`${f.key}_en`, `${f.key}_ar`] : [f.key]));
    const { data: cur } = await supabase.from('website_settings').select('value').eq('key', settingKey).maybeSingle();
    const merged = { ...(cur?.value ?? {}), ...Object.fromEntries(keys.map((k) => [k, v![k] ?? null])) };
    const { error } = await supabase.from('website_settings').upsert({ key: settingKey, value: merged });
    setBusy(false);
    if (error) toast.error(error.message); else { toast.success(t('a.saved')); onSaved?.(); }
  };
  return (
    <section className="a-card p-6">
      <h2 className="text-lg font-bold">{title}</h2>
      {sub && <p className="mb-4 mt-1 text-sm text-slate-500">{sub}</p>}
      {!v ? <Loader2 className="h-5 w-5 animate-spin text-slate-400" /> : (
        <form className="mt-4" onSubmit={(e) => { e.preventDefault(); save(); }}>
          <FormGrid fields={fields} values={v} setValue={(k, val) => setV((x) => ({ ...x!, [k]: val }))} />
          <div className="mt-6 flex justify-end"><button className="a-btn-primary" disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}{t('a.save')}</button></div>
        </form>
      )}
    </section>
  );
}

export function Thumb({ src }: { src?: string | null }) {
  return src ? <img src={mediaUrl(src)} alt="" className="h-10 w-10 rounded-lg border border-slate-200 object-cover" loading="lazy" /> : <div className="h-10 w-10 rounded-lg bg-slate-100" />;
}

export function Forbidden() {
  const { t } = useI18n();
  return <div className="a-card p-10 text-center text-slate-500">{t('a.forbidden')}</div>;
}
