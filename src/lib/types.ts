export type Lang = 'ar' | 'en';

export interface Category {
  id: string; slug: string; name_en: string; name_ar: string;
  description_en: string | null; description_ar: string | null;
  image_url: string | null; accent_color: string | null;
  is_visible: boolean; sort_order: number;
}

export interface ProductImage { id: string; product_id: string; url: string; alt_en: string | null; alt_ar: string | null; sort_order: number }

export interface Variant {
  id: string; product_id: string; name_en: string; name_ar: string; sku: string | null;
  price: number; sale_price: number | null; stock: number; is_active: boolean; sort_order: number;
}

export interface Product {
  id: string; slug: string; sku: string | null; name_en: string; name_ar: string;
  short_desc_en: string | null; short_desc_ar: string | null;
  description_en: string | null; description_ar: string | null;
  ingredients_en: string | null; ingredients_ar: string | null;
  benefits_en: string | null; benefits_ar: string | null;
  how_to_use_en: string | null; how_to_use_ar: string | null;
  details_en: string | null; details_ar: string | null;
  skin_types: string[]; size_label: string | null;
  badge_en: string | null; badge_ar: string | null;
  price: number; sale_price: number | null; stock: number;
  is_active: boolean; is_featured: boolean; is_best_seller: boolean; is_bundle?: boolean;
  sort_order: number; sales_count: number; created_at: string;
  meta_title: string | null; meta_description: string | null;
  meta_title_ar?: string | null; meta_description_ar?: string | null;
  product_images?: ProductImage[];
  product_variants?: Variant[];
  product_categories?: { category_id: string }[];
}

export interface Pricing { product_id: string; variant_id: string | null; unit_price: number; original_price: number }

export interface BundleComponent {
  quantity: number; id: string; slug: string; name_en: string; name_ar: string;
  image: string | null; unit_price: number; size_label: string | null;
}

export interface PricedProduct extends Product {
  unit_price: number; original_price: number; images: ProductImage[]; variants: Variant[];
  category_ids: string[]; variantPrices: Record<string, Pricing>; inStock: boolean; totalStock: number;
}

export interface HomeSection {
  key: string; title_en: string | null; title_ar: string | null; subtitle_en: string | null; subtitle_ar: string | null;
  content: Record<string, any>; is_visible: boolean; sort_order: number;
}

export interface Banner {
  id: string; placement: string; title_en: string | null; title_ar: string | null; subtitle_en: string | null; subtitle_ar: string | null;
  cta_en: string | null; cta_ar: string | null; link: string | null; image_desktop: string | null; image_mobile: string | null;
  bg_color: string | null; text_color: string | null; is_active: boolean; sort_order: number; starts_at: string | null; ends_at: string | null;
}

export interface SocialLink { id: string; platform: string; label: string | null; url: string; is_enabled: boolean; sort_order: number }

export interface Review {
  id: string; product_id: string | null; customer_name: string; rating: number; body: string;
  photo_url: string | null; status: 'pending' | 'approved' | 'rejected'; show_on_home: boolean; created_at: string;
}

export interface Governorate {
  id: string; name_en: string; name_ar: string; fee: number; estimate_en: string | null; estimate_ar: string | null;
  is_active: boolean; sort_order: number;
}
export interface Area {
  id: string; governorate_id: string; name_en: string; name_ar: string; fee: number | null;
  estimate_en: string | null; estimate_ar: string | null; is_active: boolean; sort_order: number;
}

export interface CartLine { product_id: string; variant_id: string | null; quantity: number }

export interface CartCalc {
  lines: Array<{
    product_id: string; variant_id: string | null; quantity: number; slug: string;
    name_en: string; name_ar: string; variant_en: string | null; variant_ar: string | null;
    image_url: string | null; unit_price: number; original_price: number; line_total: number; available: number;
  }>;
  errors: Array<{ code: string; product_id?: string; variant_id?: string; available?: number; name_en?: string; name_ar?: string }>;
  subtotal: number; promo_discount: number; promo_label_en: string | null; promo_label_ar: string | null;
  coupon_code: string | null; coupon_discount: number; coupon_error: string | null;
  shipping_fee: number | null; free_shipping: boolean; free_shipping_threshold: number | null;
  shipping_estimate_en: string | null; shipping_estimate_ar: string | null; tax: number; total: number;
}

export type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'returned';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'unpaid' | 'refunded';
export const ORDER_STATUSES: OrderStatus[] = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned'];
export const PAYMENT_STATUSES: PaymentStatus[] = ['pending', 'paid', 'failed', 'unpaid', 'refunded'];
