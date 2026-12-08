import { Routes, Route, Navigate } from 'react-router-dom';
import AdminLayout from './layouts/AdminLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Orders from './pages/Orders';
import MissedBookings from './pages/MissedBookings';
import StoreBookings from './pages/StoreBookings';
import Customers from './pages/Customers';
import Settings from './pages/Settings';
import Categories from './pages/Categories';
import SubCategories from './pages/SubCategories';
import ChildCategories from './pages/ChildCategories';
import Coupons from './pages/Coupons';
import Transactions from './pages/Transactions';
import Reviews from './pages/Reviews';
import Banners from './pages/Banners';
import FAQs from './pages/FAQs';
import Blogs from './pages/Blogs';
import Pages from './pages/Pages';
import AboutCMS from './pages/AboutCMS';
import Tickets from './pages/Tickets';
import Shipping from './pages/Shipping';
import Attributes from './pages/Attributes';
import Notifications from './pages/Notifications';
import AppManagement from './pages/AppManagement';
import Subscribers from './pages/Subscribers';
import BrandValues from './pages/BrandValues';
import AtelierCMS from './pages/AtelierCMS';
import AppPromoCMS from './pages/AppPromoCMS';
import InstagramCMS from './pages/InstagramCMS';
import PaymentSettings from './pages/PaymentSettings';
import TaxSettings from './pages/TaxSettings';
import DynamicFavicon from './components/DynamicFavicon';

function App() {
  return (
    <>
      <DynamicFavicon />
      <Routes>
      <Route path="/login" element={<Login />} />

      {/* Protected Admin Routes */}
      <Route path="/" element={<AdminLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="products" element={<Products />} />
        <Route path="products/:id" element={<Products />} />
        <Route path="categories" element={<Categories />} />
        <Route path="sub-categories" element={<SubCategories />} />
        <Route path="child-categories" element={<ChildCategories />} />
        <Route path="attributes" element={<Attributes />} />
        <Route path="orders" element={<Orders />} />
        <Route path="store-bookings" element={<StoreBookings />} />
        <Route path="missed-bookings" element={<MissedBookings />} />
        <Route path="customers" element={<Customers />} />
        <Route path="transactions" element={<Transactions />} />
        <Route path="coupons" element={<Coupons />} />
        <Route path="banners" element={<Banners />} />
        <Route path="faqs" element={<FAQs />} />
        <Route path="blogs" element={<Blogs />} />
        <Route path="pages" element={<Pages />} />
        <Route path="about-cms" element={<AboutCMS />} />
        <Route path="tickets" element={<Tickets />} />
        <Route path="reviews" element={<Reviews />} />
        <Route path="shipping" element={<Shipping />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="settings" element={<Settings />} />
        <Route path="app-management" element={<AppManagement />} />
        <Route path="subscribers" element={<Subscribers />} />
        <Route path="brand-values" element={<BrandValues />} />
        <Route path="atelier-cms" element={<AtelierCMS />} />
        <Route path="app-promo-cms" element={<AppPromoCMS />} />
        <Route path="instagram-cms" element={<InstagramCMS />} />
        <Route path="payment-settings" element={<PaymentSettings />} />
        <Route path="tax-settings" element={<TaxSettings />} />
      </Route>

      {/* Redirect all other paths to Dashboard (which redirects to Login if not authed) */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </>
  );
}

export default App;
