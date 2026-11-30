import { useEffect, useState, type FormEvent } from 'react';
import { Loader2, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { useI18n } from '@/lib/i18n';
import { date } from '@/lib/format';
import { adminFetch, Badge, Modal, PageHeader, Toggle, useAdmin, useL } from '../ui';

export default function Admins() {
  const { t, lang } = useI18n();
  const L = useL();
  const { session } = useAdmin();
  const [rows, setRows] = useState<any[] | null>(null);
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ email: '', password: '', full_name: '', role: 'support' });
  const [busy, setBusy] = useState(false);
  const load = () => adminFetch('/api/admin/users').then(setRows).catch((e) => { toast.error(e.message); setRows([]); });
  useEffect(() => { load(); }, []);
  const roles: Record<string, string> = {
    owner: L('Owner — everything incl. admins', 'مالك — كل حاجة'), admin: L('Admin — everything except admin users', 'مدير — كل حاجة ماعدا المشرفين'),
    editor: L('Editor — products, content, coupons', 'محرر — المنتجات، المحتوى، الكوبونات'), support: L('Support — orders, customers, reviews', 'دعم — الطلبات، العملاء، التقييمات'),
  };
  const create = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true);
    try { await adminFetch('/api/admin/users', { method: 'POST', body: JSON.stringify(f) }); toast.success(t('a.saved')); setOpen(false); setF({ email: '', password: '', full_name: '', role: 'support' }); load(); }
    catch (err) { toast.error((err as Error).message); }
    setBusy(false);
  };
  const patch = async (user_id: string, p: any) => {
    try { await adminFetch('/api/admin/users', { method: 'PATCH', body: JSON.stringify({ user_id, ...p }) }); load(); }
    catch (err) { toast.error((err as Error).message); }
  };
  return (
    <div>
      <PageHeader title={t('a.admins')} sub={L('There is no public sign-up. Only accounts created here can sign in to /admin.', 'مفيش تسجيل عام. بس الحسابات اللي بتتعمل هنا تقدر تدخل /admin.')} actions={<button className="a-btn-primary" onClick={() => setOpen(true)}><Plus className="h-4 w-4" />{t('a.add')}</button>} />
      <div className="a-card overflow-x-auto">
        <table className="w-full min-w-[640px]">
          <thead className="border-b border-slate-200 bg-slate-50/60"><tr><th className="a-th">{t('a.email')}</th><th className="a-th">{L('Role', 'الصلاحية')}</th><th className="a-th">{t('a.date')}</th><th className="a-th">{t('a.active')}</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {!rows ? <tr><td colSpan={4} className="a-td"><Loader2 className="mx-auto h-5 w-5 animate-spin text-slate-400" /></td></tr> : rows.map((r) => {
              const me = r.user_id === session.user.id;
              return (
                <tr key={r.user_id}>
                  <td className="a-td"><p className="font-medium">{r.full_name || r.email}</p><p className="text-xs text-slate-400">{r.email}</p>{me && <Badge tone="blue">{L('You', 'إنتِ')}</Badge>}</td>
                  <td className="a-td"><select disabled={me} className="a-input !w-auto" value={r.role} onChange={(e) => patch(r.user_id, { role: e.target.value })}>{Object.keys(roles).map((k) => <option key={k} value={k}>{k}</option>)}</select></td>
                  <td className="a-td text-xs text-slate-500">{date(r.created_at, lang)}</td>
                  <td className="a-td"><Toggle checked={r.is_active} onChange={(v) => !me && patch(r.user_id, { is_active: v })} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <ul className="mt-4 space-y-1 text-xs text-slate-500">{Object.entries(roles).map(([k, v]) => <li key={k}><b>{k}</b>: {v.split('—')[1] || v}</li>)}</ul>
      <Modal open={open} onClose={() => setOpen(false)} title={L('New admin', 'مشرف جديد')}>
        <form onSubmit={create} className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><label className="a-label">{L('Full name', 'الاسم')}</label><input className="a-input" value={f.full_name} onChange={(e) => setF({ ...f, full_name: e.target.value })} /></div>
          <div><label className="a-label">{t('a.email')}</label><input type="email" required dir="ltr" className="a-input" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
          <div><label className="a-label">{t('a.password')} (10+)</label><input type="password" required minLength={10} dir="ltr" autoComplete="new-password" className="a-input" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></div>
          <div className="sm:col-span-2"><label className="a-label">{L('Role', 'الصلاحية')}</label><select className="a-input" value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })}>{Object.entries(roles).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
          <div className="flex justify-end gap-2 sm:col-span-2"><button type="button" className="a-btn-ghost" onClick={() => setOpen(false)}>{t('a.cancel')}</button><button className="a-btn-primary" disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}{t('a.save')}</button></div>
        </form>
      </Modal>
    </div>
  );
}
