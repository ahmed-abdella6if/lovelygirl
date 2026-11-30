import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '@/lib/i18n';
import { useWishlist } from '@/lib/cart';
import { fetchProducts } from '@/lib/catalog';
import type { PricedProduct } from '@/lib/types';
import { Seo } from '@/lib/seo';
import ProductCard from '@/components/store/ProductCard';
import { EmptyState, ProductCardSkeleton } from '@/components/store/ui';

export default function Wishlist() {
  const { t } = useI18n();
  const { ids } = useWishlist();
  const [list, setList] = useState<PricedProduct[] | null>(null);
  useEffect(() => {
    if (!ids.length) { setList([]); return; }
    fetchProducts({ ids }).then(setList).catch(() => setList([]));
  }, [ids]);
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-8">
      <Seo title={t('wishlist.title')} noindex />
      <h1 className="font-display mb-8 text-5xl font-extrabold">{t('wishlist.title')}</h1>
      {!list ? <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{[1, 2, 3, 4].map((i) => <ProductCardSkeleton key={i} />)}</div>
        : !list.length ? <EmptyState title={t('wishlist.empty')} action={<Link to="/shop" className="btn-primary">{t('common.shopNow')}</Link>} />
          : <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">{list.map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}</div>}
    </div>
  );
}
