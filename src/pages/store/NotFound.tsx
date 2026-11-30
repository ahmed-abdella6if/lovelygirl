import { Link } from 'react-router-dom';
import { useI18n } from '@/lib/i18n';
import { Seo } from '@/lib/seo';
import { EmptyState } from '@/components/store/ui';

export default function NotFound() {
  const { t } = useI18n();
  return (
    <div className="py-10">
      <Seo title="404" noindex />
      <p className="font-display text-center text-[8rem] font-extrabold leading-none text-brand">404</p>
      <EmptyState title={t('notFound.title')} sub={t('notFound.sub')} action={<Link className="btn-primary" to="/">{t('nav.home')}</Link>} />
    </div>
  );
}
