import { supabase } from './supabase';
import type { BundleComponent, Pricing, PricedProduct, Product, Review } from './types';

const SELECT = '*, product_images(*), product_variants(*), product_categories(category_id)';

export async function attachPricing(products: Product[]): Promise<PricedProduct[]> {
  if (!products.length) return [];
  const { data } = await supabase.from('product_pricing').select('*').in('product_id', products.map((p) => p.id));
  const pricing = (data ?? []) as Pricing[];
  return products.map((p) => {
    const variants = (p.product_variants ?? []).filter((v) => v.is_active).sort((a, b) => a.sort_order - b.sort_order);
    const base = pricing.find((x) => x.product_id === p.id && !x.variant_id);
    const variantPrices: Record<string, Pricing> = {};
    for (const x of pricing) if (x.product_id === p.id && x.variant_id) variantPrices[x.variant_id] = x;
    const firstV = variants[0] ? variantPrices[variants[0].id] : undefined;
    const unit = Number(firstV?.unit_price ?? base?.unit_price ?? p.sale_price ?? p.price);
    const orig = Number(firstV?.original_price ?? base?.original_price ?? p.price);
    const totalStock = variants.length ? variants.reduce((s, v) => s + v.stock, 0) : p.stock;
    return {
      ...p,
      unit_price: unit,
      original_price: orig,
      images: [...(p.product_images ?? [])].sort((a, b) => a.sort_order - b.sort_order),
      variants,
      category_ids: (p.product_categories ?? []).map((c) => c.category_id),
      variantPrices,
      totalStock,
      inStock: totalStock > 0,
    };
  });
}

export async function fetchProducts(opts: { ids?: string[]; limit?: number } = {}) {
  let q = supabase.from('products').select(SELECT).eq('is_active', true).order('sort_order').order('created_at', { ascending: false });
  if (opts.ids) q = q.in('id', opts.ids);
  if (opts.limit) q = q.limit(opts.limit);
  const { data, error } = await q;
  if (error) throw error;
  return attachPricing((data ?? []) as Product[]);
}

export async function fetchProductBySlug(slug: string) {
  const { data, error } = await supabase.from('products').select(SELECT).eq('slug', slug).eq('is_active', true).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return (await attachPricing([data as Product]))[0];
}

/** What's inside a bundle, with each product's current price (for the "bought separately" comparison). */
export async function fetchBundleItems(bundleId: string): Promise<BundleComponent[]> {
  const { data } = await supabase.from('product_bundle_items')
    .select('quantity, sort_order, product:products!product_bundle_items_product_id_fkey(id, slug, name_en, name_ar, size_label, price, sale_price, product_images(url, sort_order))')
    .eq('bundle_id', bundleId).order('sort_order');
  const rows = ((data ?? []) as any[]).filter((r) => r.product);
  if (!rows.length) return [];
  const { data: pr } = await supabase.from('product_pricing').select('*').in('product_id', rows.map((r) => r.product.id)).is('variant_id', null);
  return rows.map((r) => {
    const x = r.product;
    const price = (pr ?? []).find((y: any) => y.product_id === x.id);
    const img = [...(x.product_images ?? [])].sort((a: any, b: any) => a.sort_order - b.sort_order)[0]?.url ?? null;
    return { quantity: r.quantity, id: x.id, slug: x.slug, name_en: x.name_en, name_ar: x.name_ar, size_label: x.size_label,
      image: img, unit_price: Number(price?.unit_price ?? x.sale_price ?? x.price) };
  });
}

export async function fetchReviews(productId?: string | null, opts: { homeOnly?: boolean; limit?: number } = {}) {
  let q = supabase.from('reviews').select('*').eq('status', 'approved').order('created_at', { ascending: false });
  if (productId) q = q.eq('product_id', productId);
  if (opts.homeOnly) q = q.eq('show_on_home', true);
  if (opts.limit) q = q.limit(opts.limit);
  const { data } = await q;
  return (data ?? []) as Review[];
}
