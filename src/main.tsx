import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './index.css';
import App from './App';
import { I18nProvider, useI18n } from './lib/i18n';
import { AR_PREFIX, isAdminPath } from './lib/langUrl';
import { StoreProvider } from './lib/store';
import { CartProvider, WishlistProvider } from './lib/cart';

/** Every <Link> stays inside the current language: Arabic pages live under /ar. */
function LangRouter() {
  const { lang } = useI18n();
  const base = lang === 'ar' && !isAdminPath(window.location.pathname) ? AR_PREFIX : '/';
  return <BrowserRouter key={base} basename={base}><App /></BrowserRouter>;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <I18nProvider>
      <StoreProvider>
        <CartProvider>
          <WishlistProvider>
            <LangRouter />
          </WishlistProvider>
        </CartProvider>
      </StoreProvider>
    </I18nProvider>
  </StrictMode>,
);
