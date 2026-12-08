import React, { useEffect, useState } from 'react';
import API from '../api';
import { Plus, Trash2, Save, RefreshCw } from 'lucide-react';
import { getUploadUrl } from '../config/urls';

const redirectTypes = ['Category', 'Product', 'URL'];

const defaultHome = { title: '', image: '', redirectType: 'Category', redirectId: '', displayOrder: 0, status: true };
const defaultBanner = {
  bannerImage: '',
  bannerType: 'Home',
  redirectType: 'Category',
  redirectId: '',

const redirectTypes = ['Category', 'Product', 'URL'];

const defaultHome = { title: '', image: '', redirectType: 'Category', redirectId: '', displayOrder: 0, status: true };
const defaultBanner = {
  bannerImage: '',
  bannerType: 'Home',
  redirectType: 'Category',
  redirectId: '',
  startDate: '',
  endDate: '',
  activeStatus: true,
  displayOrder: 0,
};
const defaultPush = { title: '', message: '', image: '', redirectType: 'None', redirectId: '', scheduleTime: '' };
const defaultMobileSettings = {
  deliveryCharges: 0,
  freeDeliveryMinimumAmount: 0,
  returnPolicy: '',
  supportEmail: '',
  supportPhone: '',
  whatsappSupport: '',
  maintenanceMode: false,
  appVersionControl: '1.0.0',
  latestAndroidVersion: '1.0.14',
  latestIosVersion: '1.0.14',
  androidStoreUrl: 'https://play.google.com/store/apps/details?id=com.srivinayakacollections.android',
  iosStoreUrl: 'https://apps.apple.com/app/id0000000000',
  forceUpdate: false,
  updateMessage: 'A new version of the app is available. Please update to enjoy the latest features and improvements.',
};
const defaultCoupon = { code: '', discountValue: '', minOrderAmount: 0, expiryDate: '', isActive: true };

const Toggle = ({ checked, onChange }) => (
  <button
    type="button"
    onClick={onChange}
    className={`w-12 h-7 rounded-full transition ${checked ? 'bg-green-500' : 'bg-gray-300'}`}
  >
    <span
      className={`block w-5 h-5 rounded-full bg-white mt-1 transition ${checked ? 'translate-x-6' : 'translate-x-1'}`}
    />
  </button>
);

const AppManagement = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [homeSections, setHomeSections] = useState([]);
  const [homeForm, setHomeForm] = useState(defaultHome);

  const [mobileBanners, setMobileBanners] = useState([]);
  const [bannerForm, setBannerForm] = useState(defaultBanner);

  const [featureProducts, setFeatureProducts] = useState([]);
  const [categoryVisibility, setCategoryVisibility] = useState([]);

  const [pushItems, setPushItems] = useState([]);
  const [pushForm, setPushForm] = useState(defaultPush);

  const [mobileSettings, setMobileSettings] = useState(defaultMobileSettings);
  const [couponForm, setCouponForm] = useState(defaultCoupon);

  const handleImageUpload = async (e, setter, field) => {
    const file = e.target.files[0];
    if (!file) return;
    const fm = new FormData(); fm.append('image', file);
    try {
      const { data } = await API.post('/api/upload', fm);
      setter(prev => ({ ...prev, [field]: getUploadUrl(data) }));
    } catch { setError('Upload failed'); }
  };

  const loadAll = async () => {
    setLoading(true);
    setError('');
    try {
      const [hs, mb, fp, cv, pn, ms] = await Promise.all([
        API.get('/api/app-management/home-sections'),
        API.get('/api/app-management/mobile-banners'),
        API.get('/api/app-management/featured-products'),
        API.get('/api/app-management/category-visibility'),
        API.get('/api/app-management/push-notifications'),
        API.get('/api/app-management/mobile-settings'),
      ]);
      setHomeSections(hs.data);
      setMobileBanners(mb.data);
      setFeatureProducts(fp.data);
      setCategoryVisibility(cv.data);
      setPushItems(pn.data);
      setMobileSettings({ ...defaultMobileSettings, ...ms.data });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load app management data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const addHomeSection = async (e) => {
    e.preventDefault();
    await API.post('/api/app-management/home-sections', homeForm);
    setHomeForm(defaultHome);
    await loadAll();
  };

  const patchHomeSection = async (id, patch) => {
    await API.put(`/api/app-management/home-sections/${id}`, patch);
    await loadAll();
  };

  const removeHomeSection = async (id) => {
    await API.delete(`/api/app-management/home-sections/${id}`);
    await loadAll();
  };

  const addMobileBanner = async (e) => {
    e.preventDefault();
    await API.post('/api/app-management/mobile-banners', bannerForm);
    setBannerForm(defaultBanner);
    await loadAll();
  };

  const patchMobileBanner = async (id, patch) => {
    await API.put(`/api/app-management/mobile-banners/${id}`, patch);
    await loadAll();
  };

  const removeMobileBanner = async (id) => {
    await API.delete(`/api/app-management/mobile-banners/${id}`);
    await loadAll();
  };

  const patchProductFlags = async (id, patch) => {
    await API.put(`/api/app-management/featured-products/${id}`, patch);
    await loadAll();
  };

  const patchCategoryVisibility = async (id, patch) => {
    await API.put(`/api/app-management/category-visibility/${id}`, patch);
    await loadAll();
  };

  const addPush = async (e) => {
    e.preventDefault();
    await API.post('/api/app-management/push-notifications', pushForm);
    setPushForm(defaultPush);
    await loadAll();
  };

  const removePush = async (id) => {
    await API.delete(`/api/app-management/push-notifications/${id}`);
    await loadAll();
  };

  const saveMobileSettings = async (e) => {
    e.preventDefault();
    await API.put('/api/app-management/mobile-settings', mobileSettings);
    await loadAll();
  };

  const createOfferCoupon = async (e) => {
    e.preventDefault();
    await API.post('/api/coupons', {
      code: couponForm.code,
      discountType: 'percent',
      discountValue: Number(couponForm.discountValue),
      minOrderAmount: Number(couponForm.minOrderAmount),
      expiryDate: couponForm.expiryDate,
      isActive: couponForm.isActive,
    });
    setCouponForm(defaultCoupon);
  };

  if (loading) return <div className="p-6">Loading app controls...</div>;

  return (
    <div className="p-6 space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">App Management</h1>
        <button onClick={loadAll} className="px-4 py-2 border rounded-lg flex items-center gap-2">
          <RefreshCw size={16} /> Refresh
        </button>
      </div>
      {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">{error}</div>}

      <section className="bg-white rounded-xl border p-4 space-y-4">
        <h2 className="font-bold text-lg">Home Page Manager</h2>
        <form className="grid grid-cols-1 md:grid-cols-6 gap-2" onSubmit={addHomeSection}>
          <input required className="border rounded p-2" placeholder="Title" value={homeForm.title} onChange={(e) => setHomeForm({ ...homeForm, title: e.target.value })} />
          <input type="file" accept="image/*" required={!homeForm.image} className="border rounded p-1 file:border-0 file:bg-gray-100 file:text-xs" onChange={(e) => handleImageUpload(e, setHomeForm, 'image')} />
          <select className="border rounded p-2" value={homeForm.redirectType} onChange={(e) => setHomeForm({ ...homeForm, redirectType: e.target.value })}>{redirectTypes.map((r) => <option key={r}>{r}</option>)}</select>
          <input className="border rounded p-2" placeholder="Redirect ID / URL" value={homeForm.redirectId} onChange={(e) => setHomeForm({ ...homeForm, redirectId: e.target.value })} />
          <input type="number" className="border rounded p-2" placeholder="Display Order" value={homeForm.displayOrder} onChange={(e) => setHomeForm({ ...homeForm, displayOrder: Number(e.target.value) })} />
          <button className="bg-amber-600 text-white rounded p-2 flex items-center justify-center gap-2"><Plus size={16} /> Add</button>
        </form>
        <div className="space-y-2">
          {homeSections.map((item) => (
            <div key={item._id} className="grid grid-cols-1 md:grid-cols-7 gap-2 border rounded p-2 items-center">
              <div className="font-semibold">{item.title}</div>
              <div className="text-xs text-gray-500 truncate">{item.image}</div>
              <div>{item.redirectType}</div>
              <div className="text-xs truncate">{item.redirectId || '-'}</div>
              <input type="number" className="border rounded p-1" value={item.displayOrder} onChange={(e) => patchHomeSection(item._id, { displayOrder: Number(e.target.value) })} />
              <Toggle checked={item.status} onChange={() => patchHomeSection(item._id, { status: !item.status })} />
              <button className="text-red-600" onClick={() => removeHomeSection(item._id)}><Trash2 size={16} /></button>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white rounded-xl border p-4 space-y-4">
        <h2 className="font-bold text-lg">Mobile Banner Manager</h2>
        <form className="grid grid-cols-1 md:grid-cols-8 gap-2" onSubmit={addMobileBanner}>
          <input type="file" accept="image/*" required={!bannerForm.bannerImage} className="border rounded p-1 file:border-0 file:bg-gray-100 file:text-xs" onChange={(e) => handleImageUpload(e, setBannerForm, 'bannerImage')} />
          <select className="border rounded p-2" value={bannerForm.bannerType} onChange={(e) => setBannerForm({ ...bannerForm, bannerType: e.target.value })}><option>Home</option><option>Promotional</option><option>Festival</option></select>
          <select className="border rounded p-2" value={bannerForm.redirectType} onChange={(e) => setBannerForm({ ...bannerForm, redirectType: e.target.value })}>{redirectTypes.map((r) => <option key={r}>{r}</option>)}</select>
          <input className="border rounded p-2" placeholder="Redirect ID / URL" value={bannerForm.redirectId} onChange={(e) => setBannerForm({ ...bannerForm, redirectId: e.target.value })} />
          <input type="date" className="border rounded p-2" value={bannerForm.startDate} onChange={(e) => setBannerForm({ ...bannerForm, startDate: e.target.value })} />
          <input type="date" className="border rounded p-2" value={bannerForm.endDate} onChange={(e) => setBannerForm({ ...bannerForm, endDate: e.target.value })} />
          <input type="number" className="border rounded p-2" placeholder="Order" value={bannerForm.displayOrder} onChange={(e) => setBannerForm({ ...bannerForm, displayOrder: Number(e.target.value) })} />
          <button className="bg-amber-600 text-white rounded p-2">Add</button>
        </form>
        <div className="space-y-2">
          {mobileBanners.map((item) => (
            <div key={item._id} className="grid grid-cols-1 md:grid-cols-8 gap-2 border rounded p-2 items-center">
              <div className="truncate text-xs">{item.bannerImage}</div>
              <div>{item.bannerType}</div>
              <div>{item.redirectType}</div>
              <div className="text-xs truncate">{item.redirectId || '-'}</div>
              <div>{item.startDate ? new Date(item.startDate).toLocaleDateString() : '-'}</div>
              <div>{item.endDate ? new Date(item.endDate).toLocaleDateString() : '-'}</div>
              <Toggle checked={item.activeStatus} onChange={() => patchMobileBanner(item._id, { activeStatus: !item.activeStatus })} />
              <button className="text-red-600" onClick={() => removeMobileBanner(item._id)}><Trash2 size={16} /></button>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white rounded-xl border p-4 space-y-4">
        <h2 className="font-bold text-lg">Featured Products Manager</h2>
        <div className="space-y-2">
          {featureProducts.map((p) => (
            <div key={p._id} className="grid grid-cols-1 md:grid-cols-6 gap-2 border rounded p-2 items-center">
              <div className="font-semibold">{p.name}</div>
              <div className="text-xs text-gray-500">{p.sku}</div>
              <label className="flex items-center gap-2 text-sm">Featured <input type="checkbox" checked={!!p.isFeatured} onChange={(e) => patchProductFlags(p._id, { isFeatured: e.target.checked })} /></label>
              <label className="flex items-center gap-2 text-sm">Trending <input type="checkbox" checked={!!p.isTrending} onChange={(e) => patchProductFlags(p._id, { isTrending: e.target.checked })} /></label>
              <label className="flex items-center gap-2 text-sm">Best Seller <input type="checkbox" checked={!!p.isBestSeller} onChange={(e) => patchProductFlags(p._id, { isBestSeller: e.target.checked })} /></label>
              <label className="flex items-center gap-2 text-sm">New Arrival <input type="checkbox" checked={!!p.isNewArrival} onChange={(e) => patchProductFlags(p._id, { isNewArrival: e.target.checked })} /></label>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white rounded-xl border p-4 space-y-4">
        <h2 className="font-bold text-lg">Category Visibility Manager</h2>
        <div className="space-y-2">
          {categoryVisibility.map((c) => (
            <div key={c._id} className="grid grid-cols-1 md:grid-cols-5 gap-2 border rounded p-2 items-center">
              <div className="font-semibold">{c.name}</div>
              <label className="flex items-center gap-2 text-sm">Show in App <input type="checkbox" checked={!!c.showInMobile} onChange={(e) => patchCategoryVisibility(c._id, { showInMobile: e.target.checked })} /></label>
              <input type="number" className="border rounded p-1" value={c.mobileDisplayOrder || 0} onChange={(e) => patchCategoryVisibility(c._id, { mobileDisplayOrder: Number(e.target.value) })} />
              <input type="file" accept="image/*" className="border rounded p-1 file:border-0 file:bg-gray-100 file:text-xs" onChange={async (e) => {
                const file = e.target.files[0]; if (!file) return; const fm = new FormData(); fm.append('image', file);
                try { const { data } = await API.post('/api/upload', fm); await patchCategoryVisibility(c._id, { mobileBannerImage: getUploadUrl(data) }); } catch { }
              }} />
              <span className="text-xs text-gray-500">{c.slug}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white rounded-xl border p-4 space-y-4">
        <h2 className="font-bold text-lg">Push Notification Manager</h2>
        <form className="grid grid-cols-1 md:grid-cols-6 gap-2" onSubmit={addPush}>
          <input required className="border rounded p-2" placeholder="Title" value={pushForm.title} onChange={(e) => setPushForm({ ...pushForm, title: e.target.value })} />
          <input required className="border rounded p-2" placeholder="Message" value={pushForm.message} onChange={(e) => setPushForm({ ...pushForm, message: e.target.value })} />
          <input type="file" accept="image/*" className="border rounded p-1 file:border-0 file:bg-gray-100 file:text-xs" onChange={(e) => handleImageUpload(e, setPushForm, 'image')} />
          <select className="border rounded p-2" value={pushForm.redirectType} onChange={(e) => setPushForm({ ...pushForm, redirectType: e.target.value })}><option>None</option>{redirectTypes.map((r) => <option key={r}>{r}</option>)}</select>
          <input className="border rounded p-2" placeholder="Redirect ID / URL" value={pushForm.redirectId} onChange={(e) => setPushForm({ ...pushForm, redirectId: e.target.value })} />
          <input type="datetime-local" className="border rounded p-2" value={pushForm.scheduleTime} onChange={(e) => setPushForm({ ...pushForm, scheduleTime: e.target.value })} />
          <button className="bg-amber-600 text-white rounded p-2 md:col-span-6">Create Notification</button>
        </form>
        <div className="space-y-2">
          {pushItems.map((n) => (
            <div key={n._id} className="grid grid-cols-1 md:grid-cols-6 gap-2 border rounded p-2 items-center">
              <div className="font-semibold">{n.title}</div>
              <div className="truncate text-sm">{n.message}</div>
              <div>{n.redirectType}</div>
              <div className="text-xs truncate">{n.redirectId || '-'}</div>
              <div>{n.scheduleTime ? new Date(n.scheduleTime).toLocaleString() : '-'}</div>
              <button className="text-red-600" onClick={() => removePush(n._id)}><Trash2 size={16} /></button>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white rounded-xl border p-4 space-y-4">
        <h2 className="font-bold text-lg">Offers & Coupons Manager</h2>
        <form className="grid grid-cols-1 md:grid-cols-5 gap-2" onSubmit={createOfferCoupon}>
          <input required className="border rounded p-2 uppercase" placeholder="Coupon code" value={couponForm.code} onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })} />
          <input required type="number" className="border rounded p-2" placeholder="Discount %" value={couponForm.discountValue} onChange={(e) => setCouponForm({ ...couponForm, discountValue: e.target.value })} />
          <input type="number" className="border rounded p-2" placeholder="Minimum cart value" value={couponForm.minOrderAmount} onChange={(e) => setCouponForm({ ...couponForm, minOrderAmount: e.target.value })} />
          <input type="date" className="border rounded p-2" value={couponForm.expiryDate} onChange={(e) => setCouponForm({ ...couponForm, expiryDate: e.target.value })} />
          <button className="bg-amber-600 text-white rounded p-2">Create Offer</button>
        </form>
        <p className="text-xs text-gray-500">Advanced coupon controls (fixed discounts, max uses) remain in the main Coupons page.</p>
      </section>

      <section className="bg-white rounded-xl border p-4 space-y-4">
        <h2 className="font-bold text-lg">Mobile App Settings</h2>
        <form className="grid grid-cols-1 md:grid-cols-3 gap-3" onSubmit={saveMobileSettings}>
          <input type="number" className="border rounded p-2" placeholder="Delivery charges" value={mobileSettings.deliveryCharges} onChange={(e) => setMobileSettings({ ...mobileSettings, deliveryCharges: Number(e.target.value) })} />
          <input type="number" className="border rounded p-2" placeholder="Free delivery minimum amount" value={mobileSettings.freeDeliveryMinimumAmount} onChange={(e) => setMobileSettings({ ...mobileSettings, freeDeliveryMinimumAmount: Number(e.target.value) })} />
          <input className="border rounded p-2" placeholder="Return policy" value={mobileSettings.returnPolicy} onChange={(e) => setMobileSettings({ ...mobileSettings, returnPolicy: e.target.value })} />
          <input className="border rounded p-2" placeholder="Support email" value={mobileSettings.supportEmail} onChange={(e) => setMobileSettings({ ...mobileSettings, supportEmail: e.target.value })} />
          <input className="border rounded p-2" placeholder="Support phone" value={mobileSettings.supportPhone} onChange={(e) => setMobileSettings({ ...mobileSettings, supportPhone: e.target.value })} />
          <input className="border rounded p-2" placeholder="WhatsApp support" value={mobileSettings.whatsappSupport} onChange={(e) => setMobileSettings({ ...mobileSettings, whatsappSupport: e.target.value })} />
          <input className="border rounded p-2" placeholder="App version control" value={mobileSettings.appVersionControl} onChange={(e) => setMobileSettings({ ...mobileSettings, appVersionControl: e.target.value })} />
          <label className="flex items-center gap-2">Maintenance mode
            <input type="checkbox" checked={mobileSettings.maintenanceMode} onChange={(e) => setMobileSettings({ ...mobileSettings, maintenanceMode: e.target.checked })} />
          </label>

          {/* ── App Update Version Control ── */}
          <div className="md:col-span-3 border-t pt-4 mt-2">
            <h3 className="font-bold text-sm uppercase tracking-widest text-amber-800 mb-3">🚀 App Update Version Control</h3>
            <p className="text-xs text-gray-500 mb-3">When you change a version number and save, a push notification is automatically sent to all app users.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Latest Android Version</label>
                <input className="border rounded p-2 w-full font-mono" placeholder="e.g. 1.0.14" value={mobileSettings.latestAndroidVersion || ''} onChange={(e) => setMobileSettings({ ...mobileSettings, latestAndroidVersion: e.target.value })} />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Latest iOS Version</label>
                <input className="border rounded p-2 w-full font-mono" placeholder="e.g. 1.0.14" value={mobileSettings.latestIosVersion || ''} onChange={(e) => setMobileSettings({ ...mobileSettings, latestIosVersion: e.target.value })} />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Android Play Store URL</label>
                <input className="border rounded p-2 w-full text-xs" placeholder="https://play.google.com/store/apps/details?id=..." value={mobileSettings.androidStoreUrl || ''} onChange={(e) => setMobileSettings({ ...mobileSettings, androidStoreUrl: e.target.value })} />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">iOS App Store URL</label>
                <input className="border rounded p-2 w-full text-xs" placeholder="https://apps.apple.com/app/id..." value={mobileSettings.iosStoreUrl || ''} onChange={(e) => setMobileSettings({ ...mobileSettings, iosStoreUrl: e.target.value })} />
              </div>
              <div className="md:col-span-2">
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Update Message (shown to users)</label>
                <textarea className="border rounded p-2 w-full text-sm" rows={2} placeholder="A new version is available..." value={mobileSettings.updateMessage || ''} onChange={(e) => setMobileSettings({ ...mobileSettings, updateMessage: e.target.value })} />
              </div>
              <div className="flex items-center gap-3">
                <Toggle
                  checked={!!mobileSettings.forceUpdate}
                  onChange={() => setMobileSettings({ ...mobileSettings, forceUpdate: !mobileSettings.forceUpdate })}
                />
                <div>
                  <span className="font-bold text-sm">Force Update</span>
                  <p className="text-xs text-gray-400">If ON, users cannot dismiss the update popup — they must update to continue.</p>
                </div>
              </div>
            </div>
          </div>

          <button className="bg-black text-white rounded p-2 flex items-center justify-center gap-2 md:col-span-3"><Save size={16} /> Save Mobile Settings</button>
        </form>
      </section>
    </div>
  );
};

export default AppManagement;
