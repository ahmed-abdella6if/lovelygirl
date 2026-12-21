import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowDown, ArrowLeft, ArrowUp, ExternalLink, ImagePlus, Loader2, Package, Plus, Save, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { mediaUrl, supabase } from '@/lib/supabase';
import { useI18n } from '@/lib/i18n';
import { money, pick, slugify } from '@/lib/format';
import { FormGrid, PageHeader, Toggle, useL, type FieldDef } from '../ui';

const SKIN = ['all', 'dry', 'oily', 'combination', 'sensitive', 'normal', 'acne', 'mature'];
const EMPTY = {
  slug: '', sku: '', name_en: '', name_ar: '', short_desc_en: '', short_desc_ar: '', description_en: '', description_ar: '',
  ingredients_en: '', ingredients_ar: '', benefits_en: '', benefits_ar: '', how_to_use_en: '', how_to_use_ar: '', details_en: '', details_ar: '',
  skin_types: [] as string[], size_label: '', badge_en: '', badge_ar: '', price: 0, sale_price: null as number | null, stock: 0,
  is_active: true, is_featured: false, is_best_seller: false, is_bundle: false, sort_order: 0, meta_title: '', meta_description: '', meta_title_ar: '', meta_description_ar: '',
};

export default function ProductEdit() {
  const { id } = useParams();
  const isNew = id === 'new';
  const nav = useNavigate();
  const { t, lang } = useI18n();
  const L = useL();
  const [p, setP] = useState<Record<string, any> | null>(isNew ? { ...EMPTY } : null);
  const [cats, setCats] = useState<any[]>([]);
  const [catIds, setCatIds] = useState<string[]>([]);
  const [images, setImages] = useState<any[]>([]);
  const [variants, setVariants] = useState<any[]>([]);
  const [removedVariants, setRemovedVariants] = useState<string[]>([]);
  const [bundleItems, setBundleItems] = useState<{ product_id: string; quantity: number }[]>([]);
  const [allProducts, setAllProducts] = useState<any[]>([]);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    supabase.from('categories').select('id,name_en,name_ar').order('sort_order').then(({ data }) => setCats(data ?? []));
    supabase.from('products').select('id,name_en,name_ar,price,sale_price,stock,is_active,is_bundle,product_variants(id)').order('sort_order')
      .then(({ data }) => setAllProducts(data ?? []));
    if (isNew) return;
    supabase.from('products').select('*, product_images(*), product_categories(category_id), product_variants(*), bundle_items:product_bundle_items!product_bundle_items_bundle_id_fkey(product_id,quantity,sort_order)').eq('id', id!).single().then(({ data, error }) => {
      if (error) { toast.error(error.message); return; }
      const { product_images, product_categories, product_variants, bundle_items, ...rest } = data;
      setBundleItems([...(bundle_items ?? [])].sort((a: any, b: any) => a.sort_order - b.sort_order).map((b: any) => ({ product_id: b.product_id, quantity: b.quantity })));
      setP(rest);
      setImages([...product_images].sort((a: any, b: any) => a.sort_order - b.sort_order));
      setCatIds(product_categories.map((c: any) => c.category_id));
      setVariants([...product_variants].sort((a: any, b: any) => a.sort_order - b.sort_order));
    });
  }, [id, isNew]);

  if (!p) return <Loader2 className="mx-auto mt-20 h-6 w-6 animate-spin text-slate-400" />;
  const set = (k: string, v: any) => setP((x) => ({ ...x!, [k]: v, ...(k === 'name_en' && isNew && !x!.slugTouched ? { slug: slugify(v) } : {}), ...(k === 'slug' ? { slugTouched: true } : {}) }));

  const upload = async (files: FileList) => {
    setUploading(true);
    const added: any[] = [];
    for (const file of Array.from(files)) {
      if (file.size > 5 * 1024 * 1024) { toast.error(`${file.name}: max 5 MB`); continue; }
      const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
      const path = `products/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error } = await supabase.storage.from('media').upload(path, file, { cacheControl: '31536000', contentType: file.type });
      if (error) { toast.error(error.message); continue; }
      added.push({ url: supabase.storage.from('media').getPublicUrl(path).data.publicUrl, alt_en: '', alt_ar: '' });
    }
    setImages((x) => [...x, ...added]);
    setUploading(false);
  };
  const moveImg = (i: number, d: number) => setImages((x) => { const a = [...x]; const [m] = a.splice(i, 1); a.splice(i + d, 0, m); return a; });

  const save = async () => {
    if (!p.name_en || !p.name_ar || !p.slug) { toast.error(L('Name (EN/AR) and slug are required', 'الاسم بالعربي والإنجليزي والرابط مطلوبين')); return; }
    if (p.is_bundle) {
      if (!bundleItems.length || bundleItems.some((b) => !b.product_id)) { toast.error(L('Pick at least one product for the bundle', 'اختاري منتج واحد على الأقل للباندل')); return; }
      if (new Set(bundleItems.map((b) => b.product_id)).size !== bundleItems.length) { toast.error(L('Each product can only be added once — raise its quantity instead', 'كل منتج يتضاف مرة واحدة — زوّدي الكمية بدل كده')); return; }
      if (variants.length) { toast.error(L('A bundle cannot have variations — remove them first', 'الباندل ميبقاش فيه أحجام — امسحيها الأول')); return; }
    }
    if (p.sale_price != null && Number(p.sale_price) >= Number(p.price)) { toast.error(L('Sale price must be lower than price', 'سعر الخصم لازم يكون أقل من السعر')); return; }
    setBusy(true);
    const { id: pid, created_at, updated_at, sales_count, slugTouched, ...rest } = p;
    void created_at; void updated_at; void sales_count; void slugTouched;
    const payload = { ...rest, sku: rest.sku || null, sale_price: rest.sale_price === '' || rest.sale_price == null ? null : Number(rest.sale_price), slug: slugify(rest.slug) };
    const res = isNew ? await supabase.from('products').insert(payload).select('id').single() : await supabase.from('products').update(payload).eq('id', pid).select('id').single();
    if (res.error) { setBusy(false); toast.error(res.error.message); return; }
    const productId = res.data.id;
    // bundle contents (replace the set; the database recalculates the bundle's stock)
    await supabase.from('product_bundle_items').delete().eq('bundle_id', productId);
    if (p.is_bundle && bundleItems.length) {
      const r = await supabase.from('product_bundle_items').insert(bundleItems.map((b, i) => ({ bundle_id: productId, product_id: b.product_id, quantity: Math.min(20, Math.max(1, Number(b.quantity) || 1)), sort_order: i })));
      if (r.error) toast.error(r.error.message);
    }
    // categories
    await supabase.from('product_categories').delete().eq('product_id', productId);
    if (catIds.length) await supabase.from('product_categories').insert(catIds.map((c) => ({ product_id: productId, category_id: c })));
    // images (replace set, keep order)
    await supabase.from('product_images').delete().eq('product_id', productId);
    if (images.length) await supabase.from('product_images').insert(images.map((im, i) => ({ product_id: productId, url: im.url, alt_en: im.alt_en || null, alt_ar: im.alt_ar || null, sort_order: i })));
    // variants (update in place to keep ids referenced by orders)
    if (removedVariants.length) await supabase.from('product_variants').delete().in('id', removedVariants);
    for (const [i, v] of variants.entries()) {
      const row = { product_id: productId, name_en: v.name_en, name_ar: v.name_ar, sku: v.sku || null, price: Number(v.price), sale_price: v.sale_price === '' || v.sale_price == null ? null : Number(v.sale_price), stock: Number(v.stock || 0), is_active: v.is_active !== false, sort_order: i };
      const r = v.id ? await supabase.from('product_variants').update(row).eq('id', v.id) : await supabase.from('product_variants').insert(row);
      if (r.error) toast.error(`${v.name_en}: ${r.error.message}`);
    }
    if (p.is_bundle) {
      const { data: fresh } = await supabase.from('products').select('stock').eq('id', productId).single();
      if (fresh) setP((x) => ({ ...x!, stock: fresh.stock }));
    }
    setBusy(false);
    toast.success(t('a.saved'));
    if (isNew) nav(`/admin/products/${productId}`, { replace: true });
    else setRemovedVariants([]);
  };

  const content: FieldDef[] = [
    { key: 'name', label: L('Product name', 'اسم المنتج'), type: 'bi', required: true },
    { key: 'short_desc', label: L('Short description', 'وصف قصير'), type: 'bi' },
    { key: 'description', label: L('Description', 'الوصف'), type: 'bi', multiline: true },
    { key: 'benefits', label: L('Benefits (one per line)', 'الفوايد (كل سطر فايدة)'), type: 'bi', multiline: true },
    { key: 'ingredients', label: L('Ingredients', 'المكونات'), type: 'bi', multiline: true },
    { key: 'how_to_use', label: L('How to use (one step per line)', 'طريقة الاستخدام (كل سطر خطوة)'), type: 'bi', multiline: true },
    { key: 'details', label: L('Product details', 'تفاصيل المنتج'), type: 'bi', multiline: true },
    { key: 'badge', label: L('Badge label (e.g. New)', 'شارة (مثلاً جديد)'), type: 'bi' },
  ];
  const pricing: FieldDef[] = [
    { key: 'price', label: L('Price (EGP)', 'السعر (ج.م)'), type: 'number', required: true },
    { key: 'sale_price', label: L('Sale price (optional)', 'سعر بعد الخصم (اختياري)'), type: 'number' },
    ...(p.is_bundle ? [] : [{ key: 'stock', label: L('Stock quantity', 'الكمية في المخزون'), type: 'number', help: variants.length ? L('Ignored while variants exist — each variant has its own stock.', 'مش بيتحسب طول ما فيه أحجام — كل حجم ليه مخزونه.') : undefined } as FieldDef]),
    { key: 'sku', label: 'SKU', type: 'text', dir: 'ltr' },
    { key: 'size_label', label: L('Size label (e.g. 200 ml)', 'الحجم (مثلاً ٢٠٠ مل)'), type: 'text' },
    { key: 'sort_order', label: t('a.sortOrder'), type: 'number' },
  ];
  const seo: FieldDef[] = [
    { key: 'slug', label: L('URL slug', 'رابط المنتج'), type: 'text', required: true, dir: 'ltr', help: `/product/${slugify(p.slug || '')}` },
    { key: 'meta_title', label: L('SEO title (English)', 'عنوان SEO (إنجليزي)'), type: 'text' },
    { key: 'meta_title_ar', label: L('SEO title (Arabic)', 'عنوان SEO (عربي)'), type: 'text' },
    { key: 'meta_description', label: L('SEO description (English)', 'وصف SEO (إنجليزي)'), type: 'textarea' },
    { key: 'meta_description_ar', label: L('SEO description (Arabic)', 'وصف SEO (عربي)'), type: 'textarea' },
  ];

  return (
    <div className="pb-24">
      <Link to="/admin/products" className="mb-3 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900"><ArrowLeft className="h-4 w-4 rtl:rotate-180" />{t('a.products')}</Link>
      <PageHeader title={isNew ? L('New product', 'منتج جديد') : pick(p, 'name', lang)} actions={<>
        {!isNew && <a href={`/product/${p.slug}`} target="_blank" className="a-btn-ghost"><ExternalLink className="h-4 w-4" />{t('a.preview')}</a>}
        <button onClick={save} disabled={busy} className="a-btn-primary">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}{t('a.save')}</button>
      </>} />
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <section className="a-card p-6"><h2 className="mb-4 font-bold">{L('Content', 'المحتوى')}</h2><FormGrid fields={content} values={p} setValue={set} /></section>

          <section className="a-card p-6">
            <div className="mb-4 flex items-center justify-between"><h2 className="font-bold">{L('Images', 'الصور')}</h2>
              <button onClick={() => fileRef.current?.click()} disabled={uploading} className="a-btn-ghost">{uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}{t('a.upload')}</button>
              <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => { if (e.target.files?.length) upload(e.target.files); e.target.value = ''; }} /></div>
            {!images.length ? <p className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-400">{L('No images yet. The first image is the main image; the second shows on hover.', 'لسه مفيش صور. أول صورة هي الأساسية والتانية بتظهر لما تقفي عليها.')}</p> : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {images.map((im, i) => (
                  <div key={im.url + i} className="group relative overflow-hidden rounded-xl border border-slate-200">
                    <img src={mediaUrl(im.url)} alt="" className="aspect-[4/5] w-full object-cover" />
                    {i === 0 && <span className="absolute start-2 top-2 rounded-full bg-brand px-2 py-0.5 text-[10px] font-bold text-white">{L('Main', 'الأساسية')}</span>}
                    <div className="absolute inset-x-0 bottom-0 flex justify-between bg-white/90 p-1">
                      <div className="flex"><button disabled={i === 0} onClick={() => moveImg(i, -1)} className="rounded p-1 hover:bg-slate-100 disabled:opacity-20"><ArrowUp className="h-3.5 w-3.5 -rotate-90 rtl:rotate-90" /></button>
                        <button disabled={i === images.length - 1} onClick={() => moveImg(i, 1)} className="rounded p-1 hover:bg-slate-100 disabled:opacity-20"><ArrowDown className="h-3.5 w-3.5 -rotate-90 rtl:rotate-90" /></button></div>
                      <button onClick={() => setImages((x) => x.filter((_, j) => j !== i))} className="rounded p-1 text-red-600 hover:bg-red-50"><Trash2 className="h-3.5 w-3.5" /></button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="a-card p-6">
            <div className="mb-1 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2"><Package className="h-5 w-5 text-brand" /><h2 className="font-bold">{L('Bundle', 'باندل')}</h2></div>
              <Toggle checked={!!p.is_bundle} onChange={(v) => { set('is_bundle', v); if (v && !bundleItems.length) setBundleItems([{ product_id: '', quantity: 1 }]); }} label={L('This product is a bundle', 'المنتج ده باندل')} />
            </div>
            <p className="mb-4 text-xs text-slate-500">{L('Sell several products together at one price. Stock is calculated automatically from the products inside, and ordering a bundle takes stock from them.', 'بيعي كذا منتج مع بعض بسعر واحد. المخزون بيتحسب لوحده من المنتجات اللي جوه، والطلب بيخصم من مخزونها.')}</p>
            {p.is_bundle && (() => {
              const choices = allProducts.filter((x) => x.id !== p.id && !x.is_bundle && !(x.product_variants?.length));
              const find = (pid: string) => allProducts.find((x) => x.id === pid);
              const worth = bundleItems.reduce((sum, b) => { const c = find(b.product_id); return sum + (c ? Number(c.sale_price ?? c.price) * (Number(b.quantity) || 1) : 0); }, 0);
              const avail = bundleItems.length && bundleItems.every((b) => find(b.product_id))
                ? Math.min(...bundleItems.map((b) => { const c = find(b.product_id); return c.is_active ? Math.floor(c.stock / (Number(b.quantity) || 1)) : 0; })) : 0;
              const price = Number(p.sale_price ?? p.price) || 0;
              return (
                <div className="space-y-3">
                  {bundleItems.map((b, i) => {
                    const upd = (k: 'product_id' | 'quantity', v: any) => setBundleItems((x) => x.map((y, j) => (j === i ? { ...y, [k]: v } : y)));
                    const c = find(b.product_id);
                    return (
                      <div key={i} className="flex flex-wrap items-center gap-2">
                        <select className="a-input min-w-0 flex-1" value={b.product_id} onChange={(e) => upd('product_id', e.target.value)}>
                          <option value="">{L('Choose a product…', 'اختاري منتج…')}</option>
                          {choices.map((x) => <option key={x.id} value={x.id}>{pick(x, 'name', lang)} — {money(Number(x.sale_price ?? x.price), lang)}{x.is_active ? '' : ` (${L('hidden', 'مخفي')})`}</option>)}
                        </select>
                        <label className="flex items-center gap-1 text-sm text-slate-500">×<input type="number" min={1} max={20} className="a-input w-20" value={b.quantity} onChange={(e) => upd('quantity', e.target.value)} /></label>
                        {c && <span className="w-24 text-xs text-slate-500">{L('in stock', 'المخزون')}: {c.stock}</span>}
                        <button onClick={() => setBundleItems((x) => x.filter((_, j) => j !== i))} className="rounded-lg p-2 text-red-600 hover:bg-red-50" aria-label={t('a.delete')}><Trash2 className="h-4 w-4" /></button>
                      </div>
                    );
                  })}
                  <button onClick={() => setBundleItems((x) => [...x, { product_id: '', quantity: 1 }])} className="a-btn-ghost"><Plus className="h-4 w-4" />{L('Add product', 'إضافة منتج')}</button>
                  <div className="grid gap-2 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-3">
                    <div><p className="text-xs text-slate-500">{L('Bought separately', 'لو اتشروا لوحدهم')}</p><p className="font-bold">{money(worth, lang)}</p></div>
                    <div><p className="text-xs text-slate-500">{L('Bundle price', 'سعر الباندل')}</p><p className={`font-bold ${price >= worth && worth > 0 ? 'text-amber-600' : ''}`}>{money(price, lang)}{worth > price && <span className="ms-1 text-xs font-semibold text-green-600">−{money(worth - price, lang)}</span>}</p></div>
                    <div><p className="text-xs text-slate-500">{L('Bundles available', 'الباندلز المتاحة')}</p><p className="font-bold">{avail}</p></div>
                  </div>
                  {price >= worth && worth > 0 && <p className="text-xs text-amber-600">{L('The bundle costs the same or more than buying the products separately.', 'الباندل بنفس سعر المنتجات لوحدها أو أغلى.')}</p>}
                </div>
              );
            })()}
          </section>

          {!p.is_bundle && (<section className="a-card p-6">
            <div className="mb-4 flex items-center justify-between">
              <div><h2 className="font-bold">{L('Variations (sizes)', 'الأحجام / الاختيارات')}</h2><p className="text-xs text-slate-500">{L('Optional. When present, customers must pick one and each has its own price & stock.', 'اختياري. لو موجودة، العميلة لازم تختار واحد وكل واحد ليه سعر ومخزون.')}</p></div>
              <button onClick={() => setVariants((v) => [...v, { name_en: '', name_ar: '', sku: '', price: p.price, sale_price: null, stock: 0, is_active: true }])} className="a-btn-ghost"><Plus className="h-4 w-4" />{t('a.add')}</button>
            </div>
            {variants.length > 0 && (
              <div className="overflow-x-auto"><table className="w-full min-w-[720px] text-sm">
                <thead><tr className="text-xs text-slate-500"><th className="p-1 text-start">EN</th><th className="p-1 text-start">AR</th><th className="p-1 text-start">SKU</th><th className="p-1 text-start">{t('a.price')}</th><th className="p-1 text-start">{L('Sale', 'خصم')}</th><th className="p-1 text-start">{t('a.stock')}</th><th className="p-1">{t('a.active')}</th><th /></tr></thead>
                <tbody>{variants.map((v, i) => {
                  const upd = (k: string, val: any) => setVariants((x) => x.map((y, j) => (j === i ? { ...y, [k]: val } : y)));
                  return (
                    <tr key={v.id || i}>
                      <td className="p-1"><input className="a-input" dir="ltr" value={v.name_en} onChange={(e) => upd('name_en', e.target.value)} /></td>
                      <td className="p-1"><input className="a-input" dir="rtl" value={v.name_ar} onChange={(e) => upd('name_ar', e.target.value)} /></td>
                      <td className="p-1"><input className="a-input" dir="ltr" value={v.sku || ''} onChange={(e) => upd('sku', e.target.value)} /></td>
                      <td className="p-1"><input type="number" className="a-input w-24" value={v.price} onChange={(e) => upd('price', e.target.value)} /></td>
                      <td className="p-1"><input type="number" className="a-input w-24" value={v.sale_price ?? ''} onChange={(e) => upd('sale_price', e.target.value === '' ? null : e.target.value)} /></td>
                      <td className="p-1"><input type="number" className="a-input w-20" value={v.stock} onChange={(e) => upd('stock', e.target.value)} /></td>
                      <td className="p-1 text-center"><Toggle checked={v.is_active !== false} onChange={(val) => upd('is_active', val)} /></td>
                      <td className="p-1"><button onClick={() => { if (v.id) setRemovedVariants((r) => [...r, v.id]); setVariants((x) => x.filter((_, j) => j !== i)); }} className="rounded-lg p-2 text-red-600 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button></td>
                    </tr>
                  );
                })}</tbody>
              </table></div>
            )}
          </section>)}
        </div>

        <div className="space-y-6">
          <section className="a-card space-y-3 p-6">
            <h2 className="font-bold">{L('Visibility', 'الظهور')}</h2>
            <Toggle checked={p.is_active} onChange={(v) => set('is_active', v)} label={L('Active (visible in store)', 'ظاهر في المتجر')} />
            <Toggle checked={p.is_featured} onChange={(v) => set('is_featured', v)} label={L('Featured', 'مميز')} />
            <Toggle checked={p.is_best_seller} onChange={(v) => set('is_best_seller', v)} label={L('Best seller', 'الأكثر مبيعًا')} />
          </section>
          <section className="a-card p-6"><h2 className="mb-4 font-bold">{L('Price & inventory', 'السعر والمخزون')}</h2>{p.is_bundle && <p className="mb-4 rounded-xl bg-blue-50 p-3 text-sm text-blue-800">{L('Stock', 'المخزون')}: <b>{isNew ? '—' : p.stock}</b> · {L('calculated from the products in the bundle', 'بيتحسب من المنتجات اللي في الباندل')}</p>}<FormGrid fields={pricing} values={p} setValue={set} /></section>
          <section className="a-card p-6">
            <h2 className="mb-3 font-bold">{t('a.categories')}</h2>
            <div className="flex flex-wrap gap-1.5">{cats.map((c) => {
              const on = catIds.includes(c.id);
              return <button key={c.id} onClick={() => setCatIds((x) => (on ? x.filter((y) => y !== c.id) : [...x, c.id]))} className={`rounded-full px-3 py-1 text-xs font-semibold ${on ? 'bg-brand text-white' : 'bg-slate-100 text-slate-700'}`}>{pick(c, 'name', lang)}</button>;
            })}</div>
            <h2 className="mb-3 mt-6 font-bold">{L('Suitable skin types', 'أنواع البشرة المناسبة')}</h2>
            <FormGrid fields={[{ key: 'skin_types', label: '', type: 'tags', options: SKIN, full: true }]} values={p} setValue={set} />
          </section>
          <section className="a-card p-6"><h2 className="mb-4 font-bold">SEO</h2><FormGrid fields={seo.map((f) => ({ ...f, full: true }))} values={p} setValue={set} /></section>
        </div>
      </div>
      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-slate-200 bg-white/95 p-3 backdrop-blur lg:ms-64">
        <div className="flex justify-end"><button onClick={save} disabled={busy} className="a-btn-primary">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}{t('a.save')}</button></div>
      </div>
    </div>
  );
}
