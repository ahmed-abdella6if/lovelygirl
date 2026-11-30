import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import StoreLayout from './components/store/StoreLayout';
import Home from './pages/store/Home';
import Shop from './pages/store/Shop';
import ProductPage from './pages/store/Product';
import CartPage from './pages/store/Cart';
import Checkout from './pages/store/Checkout';
import OrderPage from './pages/store/Order';
import Track from './pages/store/Track';
import ContentPage from './pages/store/ContentPage';
import Contact from './pages/store/Contact';
import Faq from './pages/store/Faq';
import Wishlist from './pages/store/Wishlist';
import NotFound from './pages/store/NotFound';

const AdminApp = lazy(() => import('./admin/AdminApp'));

function AdminFallback() {
  return <div className="grid min-h-screen place-items-center bg-slate-50 text-sm text-slate-500">Loading…</div>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/admin/*" element={<Suspense fallback={<AdminFallback />}><AdminApp /></Suspense>} />
      <Route element={<StoreLayout />}>
        <Route index element={<Home />} />
        <Route path="shop" element={<Shop />} />
        <Route path="shop/:category" element={<Shop />} />
        <Route path="product/:slug" element={<ProductPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="checkout" element={<Checkout />} />
        <Route path="order/:number" element={<OrderPage />} />
        <Route path="track" element={<Track />} />
        <Route path="about" element={<ContentPage slug="about" />} />
        <Route path="pages/:slug" element={<ContentPage />} />
        <Route path="contact" element={<Contact />} />
        <Route path="faq" element={<Faq />} />
        <Route path="wishlist" element={<Wishlist />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
