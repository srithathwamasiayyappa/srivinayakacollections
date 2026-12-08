import React, { useEffect, useState } from 'react';
import { Save, Loader2, Globe, Mail, Phone, MapPin, Smartphone, Image as ImageIcon } from 'lucide-react';
import API from '../api';
import { getImageDisplayUrl } from '../config/urls';

const Settings = () => {
    const [settings, setSettings] = useState({
        siteName: 'SRI VINAYAKA',
        email: 'care@srivinayakacollections.com',
        phone: '+91 83094 70360',
        address: 'Artisan Hills, Banjara Marg, Hyderabad',
        currency: 'INR (₹)',
        fallPicoPrice: 300,
        underskirtPrice: 800,
        instagram: '',
        youtube: '',
        whatsapp: '',
        androidLink: '',
        iosLink: '',
        logo: '',
        favicon: '',
        footerLogo: '',
        footerTitle: 'THE HERITAGE HUB',
        footerDescription: 'Authentic, handcrafted sarees curated directly from the master weavers of India. Delivering heritage globally with love and precision.',
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const { data } = await API.get('/api/settings/general');
                if (data && data.value) {
                    const normalizedValue = { ...data.value };
                    // Migrate legacy facebook key to youtube if needed
                    if (normalizedValue.facebook && !normalizedValue.youtube) {
                        normalizedValue.youtube = normalizedValue.facebook;
                    }
                    setSettings(prev => ({
                        ...prev,
                        ...normalizedValue
                    }));
                }
            } catch (error) {
                console.error('Error fetching settings', error);
            } finally {
                setLoading(false);
            }
        };
        fetchSettings();
    }, []);

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const fm = new FormData();
        fm.append('image', file);
        try {
            const { data } = await API.post('/api/upload', fm);
            setSettings(prev => ({ ...prev, logo: data }));
        } catch {
            alert('Logo upload failed');
        }
    };

    const handleFaviconUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const fm = new FormData();
        fm.append('image', file);
        try {
            const { data } = await API.post('/api/upload', fm);
            setSettings(prev => ({ ...prev, favicon: data }));
        } catch {
            alert('Favicon upload failed');
        }
    };

    const handleFooterLogoUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const fm = new FormData();
        fm.append('image', file);
        try {
            const { data } = await API.post('/api/upload', fm);
            setSettings(prev => ({ ...prev, footerLogo: data }));
        } catch {
            alert('Footer Logo upload failed');
        }
    };

    const onSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await API.put('/api/settings/general', {
                value: settings,
                description: 'General Store Configuration'
            });
            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
        } catch (error) {
            alert('Failed to save settings');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="p-8 flex items-center gap-2 font-medium"><Loader2 className="animate-spin" /> Loading configurations...</div>;

    return (
        <div className="p-8 max-w-5xl">
            <div className="mb-8">
                <h1 className="text-4xl font-serif font-black text-gray-900 mb-2">General Settings</h1>
                <p className="text-gray-500">Global store configurations visible on the customer website footer and header.</p>
            </div>

            <form onSubmit={onSave} className="space-y-8">
                {/* Store Basics */}
                <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="bg-gray-50 px-8 py-4 border-b border-gray-100 flex items-center gap-2">
                        <Globe size={18} className="text-amber-900" />
                        <h3 className="text-sm font-black uppercase tracking-widest text-gray-700">Store Identity</h3>
                    </div>
                    <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Store Name</label>
                            <input className="w-full bg-gray-50 border border-gray-100 focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 p-4 rounded-xl transition" value={settings.siteName} onChange={(e) => setSettings({ ...settings, siteName: e.target.value })} />
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Currency Symbol</label>
                            <input className="w-full bg-gray-50 border border-gray-100 focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 p-4 rounded-xl transition font-mono" value={settings.currency} onChange={(e) => setSettings({ ...settings, currency: e.target.value })} />
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Support Email</label>
                            <input className="w-full bg-gray-50 border border-gray-100 focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 p-4 rounded-xl transition" value={settings.email} onChange={(e) => setSettings({ ...settings, email: e.target.value })} />
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Support Phone</label>
                            <input className="w-full bg-gray-50 border border-gray-100 focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 p-4 rounded-xl transition" value={settings.phone} onChange={(e) => setSettings({ ...settings, phone: e.target.value })} />
                        </div>
                        <div className="md:col-span-2">
                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Store Address</label>
                            <textarea className="w-full bg-gray-50 border border-gray-100 focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 p-4 rounded-xl transition h-20 resize-none" value={settings.address} onChange={(e) => setSettings({ ...settings, address: e.target.value })} />
                        </div>

                        <div className="md:col-span-2 pt-4 border-t border-gray-100">
                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">Official Store Logo</label>
                            <div className="flex flex-col md:flex-row items-center gap-8">
                                <div className="w-32 h-32 bg-gray-50 rounded-2xl border border-gray-100 flex items-center justify-center overflow-hidden p-4 group relative">
                                    {settings.logo ? (
                                        <img src={getImageDisplayUrl(settings.logo)} className="w-full h-full object-contain" alt="Logo" />
                                    ) : (
                                        <ImageIcon size={40} className="text-gray-200" />
                                    )}
                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center pointer-events-none">
                                        <span className="text-[8px] font-black text-white uppercase tracking-widest">Preview</span>
                                    </div>
                                </div>
                                <div className="flex-1 space-y-4">
                                    <p className="text-xs text-gray-500 leading-relaxed max-w-sm">This logo will be displayed on the header and footer of your website. Transparent PNG recommended for best visual results.</p>
                                    <div className="flex items-center gap-4">
                                        <label className="bg-white border border-gray-200 hover:border-amber-900 px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest cursor-pointer transition shadow-sm">
                                            Update Logo
                                            <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                                        </label>
                                        {settings.logo && (
                                            <button type="button" onClick={() => setSettings({ ...settings, logo: '' })} className="text-red-600 text-[10px] font-black uppercase tracking-widest hover:underline">Remove</button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="md:col-span-2 pt-4 border-t border-gray-100">
                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">Browser Icon (Favicon)</label>
                            <div className="flex flex-col md:flex-row items-center gap-8">
                                <div className="w-16 h-16 bg-gray-50 rounded-xl border border-gray-100 flex items-center justify-center overflow-hidden p-2 group relative">
                                    {settings.favicon ? (
                                        <img src={getImageDisplayUrl(settings.favicon)} className="w-full h-full object-contain" alt="Favicon" />
                                    ) : (
                                        <Globe size={24} className="text-gray-200" />
                                    )}
                                </div>
                                <div className="flex-1 space-y-4">
                                    <p className="text-xs text-gray-500 leading-relaxed max-w-sm">This icon will appear in browser tabs. Square PNG or ICO recommended (32x32px or 64x64px).</p>
                                    <div className="flex items-center gap-4">
                                        <label className="bg-white border border-gray-200 hover:border-amber-900 px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest cursor-pointer transition shadow-sm">
                                            Update Favicon
                                            <input type="file" className="hidden" accept="image/*" onChange={handleFaviconUpload} />
                                        </label>
                                        {settings.favicon && (
                                            <button type="button" onClick={() => setSettings({ ...settings, favicon: '' })} className="text-red-600 text-[10px] font-black uppercase tracking-widest hover:underline">Remove</button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Artisan Pricing */}
                <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="bg-gray-50 px-8 py-4 border-b border-gray-100 flex items-center gap-2">
                        <Save size={18} className="text-amber-900" />
                        <h3 className="text-sm font-black uppercase tracking-widest text-gray-700">Artisan Service Fees</h3>
                    </div>
                    <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Fall & Pico Fee (₹)</label>
                            <input type="number" className="w-full bg-gray-50 border border-gray-100 focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 p-4 rounded-xl transition font-bold" value={settings.fallPicoPrice} onChange={(e) => setSettings({ ...settings, fallPicoPrice: e.target.value })} />
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Premium Underskirt Fee (₹)</label>
                            <input type="number" className="w-full bg-gray-50 border border-gray-100 focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 p-4 rounded-xl transition font-bold" value={settings.underskirtPrice} onChange={(e) => setSettings({ ...settings, underskirtPrice: e.target.value })} />
                        </div>
                    </div>
                </div>

                {/* Mobile Experience */}
                <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="bg-gray-50 px-8 py-4 border-b border-gray-100 flex items-center gap-2">
                        <Smartphone size={18} className="text-amber-900" />
                        <h3 className="text-sm font-black uppercase tracking-widest text-gray-700">Mobile Experience</h3>
                    </div>
                    <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Google Play Store Link</label>
                            <input className="w-full bg-gray-50 border border-gray-100 focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 p-4 rounded-xl transition text-sm" value={settings.androidLink} onChange={(e) => setSettings({ ...settings, androidLink: e.target.value })} placeholder="https://play.google.com/store/apps/..." />
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Apple App Store Link</label>
                            <input className="w-full bg-gray-50 border border-gray-100 focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 p-4 rounded-xl transition text-sm" value={settings.iosLink} onChange={(e) => setSettings({ ...settings, iosLink: e.target.value })} placeholder="https://apps.apple.com/app/..." />
                        </div>
                    </div>
                </div>

                {/* Social Curations */}
                <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="bg-gray-50 px-8 py-4 border-b border-gray-100 flex items-center gap-2">
                        <Globe size={18} className="text-amber-900" />
                        <h3 className="text-sm font-black uppercase tracking-widest text-gray-700">Social Curations</h3>
                    </div>
                    <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Instagram Handle/URL</label>
                            <input className="w-full bg-gray-50 border border-gray-100 focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 p-4 rounded-xl transition text-sm" value={settings.instagram} onChange={(e) => setSettings({ ...settings, instagram: e.target.value })} placeholder="@srivinayaka_silk" />
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">YouTube Channel</label>
                            <input className="w-full bg-gray-50 border border-gray-100 focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 p-4 rounded-xl transition text-sm" value={settings.youtube} onChange={(e) => setSettings({ ...settings, youtube: e.target.value })} placeholder="youtube.com/@srivinayakacollections" />
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">WhatsApp Direct</label>
                            <input className="w-full bg-gray-50 border border-gray-100 focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 p-4 rounded-xl transition text-sm font-mono" value={settings.whatsapp} onChange={(e) => setSettings({ ...settings, whatsapp: e.target.value })} placeholder="+9183094..." />
                        </div>
                    </div>
                </div>

                {/* Footer Configuration */}
                <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="bg-gray-50 px-8 py-4 border-b border-gray-100 flex items-center gap-2">
                        <ImageIcon size={18} className="text-amber-900" />
                        <h3 className="text-sm font-black uppercase tracking-widest text-gray-700">Footer Configuration</h3>
                    </div>
                    <div className="p-8 space-y-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Footer Badge/Title</label>
                                <input className="w-full bg-gray-50 border border-gray-100 focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 p-4 rounded-xl transition" value={settings.footerTitle} onChange={(e) => setSettings({ ...settings, footerTitle: e.target.value })} placeholder="SRI VINAYAKA" />
                            </div>
                        </div>

                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Footer Description</label>
                            <textarea className="w-full bg-gray-50 border border-gray-100 focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 p-4 rounded-xl transition h-24 resize-none" value={settings.footerDescription} onChange={(e) => setSettings({ ...settings, footerDescription: e.target.value })} placeholder="Authentic, handcrafted sarees curated directly from the master weavers of India. Delivering heritage globally with love and precision." />
                        </div>

                        <div className="pt-4 border-t border-gray-100">
                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">Footer Logo (Optional)</label>
                            <div className="flex flex-col md:flex-row items-center gap-8">
                                <div className="w-32 h-32 bg-gray-900 rounded-2xl border border-gray-800 flex items-center justify-center overflow-hidden p-4 group relative">
                                    {settings.footerLogo ? (
                                        <img src={getImageDisplayUrl(settings.footerLogo)} className="w-full h-full object-contain" alt="Footer Logo" />
                                    ) : settings.logo ? (
                                        <div className="text-center">
                                            <img src={getImageDisplayUrl(settings.logo)} className="w-full h-full object-contain opacity-30 grayscale" alt="Default Logo" />
                                            <span className="absolute inset-0 flex items-center justify-center text-[8px] font-black text-white/50 uppercase tracking-widest">Reusing Header Logo</span>
                                        </div>
                                    ) : (
                                        <ImageIcon size={40} className="text-gray-800" />
                                    )}
                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center pointer-events-none">
                                        <span className="text-[8px] font-black text-white uppercase tracking-widest">Preview</span>
                                    </div>
                                </div>
                                <div className="flex-1 space-y-4">
                                    <p className="text-xs text-gray-500 leading-relaxed max-w-sm">By default, the header logo is used in the footer. Upload a specific logo here if you want a different one for the dark footer background.</p>
                                    <div className="flex items-center gap-4">
                                        <label className="bg-white border border-gray-200 hover:border-amber-900 px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest cursor-pointer transition shadow-sm">
                                            Upload Footer Logo
                                            <input type="file" className="hidden" accept="image/*" onChange={handleFooterLogoUpload} />
                                        </label>
                                        {settings.footerLogo && (
                                            <button type="button" onClick={() => setSettings({ ...settings, footerLogo: '' })} className="text-red-600 text-[10px] font-black uppercase tracking-widest hover:underline">Reset to Default</button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex justify-end gap-4 items-center">
                    {saved && <span className="text-green-600 font-bold text-sm animate-pulse">Configurations Purified & Saved!</span>}
                    <button
                        type="submit"
                        disabled={saving}
                        className="bg-amber-900 hover:bg-black text-white font-black uppercase tracking-widest text-xs py-5 px-12 rounded-2xl flex items-center gap-3 transition-all active:scale-95 shadow-xl shadow-amber-900/30 disabled:bg-gray-400"
                    >
                        {saving ? <Loader2 className="animate-spin" /> : <Save size={16} />}
                        Sync Master Controls
                    </button>
                </div>
            </form>
        </div>
    );
};

export default Settings;
