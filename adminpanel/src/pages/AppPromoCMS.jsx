import React, { useState, useEffect } from 'react';
import API from '../api';
import { Save, Image as ImageIcon, Smartphone, Apple, Play, X } from 'lucide-react';
import { getUploadUrl } from '../config/urls';

const AppPromoCMS = () => {
    const [formData, setFormData] = useState({
        badge: '',
        title: '',
        description: '',
        mockupImage: '',
        mockupImages: [],
        backgroundImage: '',
        appleStoreLink: '',
        playStoreLink: '',
        isActive: true
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const { data } = await API.get('/api/cms/app-promo');
            if (data) setFormData({
                ...data,
                mockupImages: data.mockupImages || [],
                backgroundImage: data.backgroundImage || ''
            });
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleImageUpload = async (e, type = 'mockup') => {
        const file = e.target.files[0];
        if (!file) return;
        const fm = new FormData();
        fm.append('image', file);
        try {
            const { data } = await API.post('/api/upload', fm);
            const url = getUploadUrl(data);
            if (type === 'background') {
                setFormData(prev => ({ ...prev, backgroundImage: url }));
            } else {
                setFormData(prev => ({ 
                    ...prev, 
                    mockupImage: prev.mockupImages.length === 0 ? url : prev.mockupImage,
                    mockupImages: [...prev.mockupImages, url] 
                }));
            }
        } catch (err) {
            setError('Upload failed');
        }
    };

    const removeImage = (index) => {
        setFormData(prev => {
            const newImages = prev.mockupImages.filter((_, i) => i !== index);
            return {
                ...prev,
                mockupImages: newImages,
                mockupImage: newImages[0] || prev.mockupImage
            };
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSuccess('');
        setError('');
        try {
            await API.post('/api/cms/app-promo', formData);
            setSuccess('App promotion updated successfully');
        } catch (err) {
            setError('Update failed');
        }
    };

    if (loading) return <div className="p-8">Loading...</div>;

    return (
        <div className="p-8 max-w-6xl mx-auto">
            <header className="mb-10 flex justify-between items-center">
                <div>
                    <h1 className="text-4xl font-serif font-black text-gray-900 tracking-tighter uppercase italic">App Store Promo CMS</h1>
                    <p className="text-gray-500 mt-2">Manage how your mobile flagship is marketed on the website.</p>
                </div>
                <button onClick={handleSubmit} className="bg-amber-800 hover:bg-amber-900 text-white px-8 py-3 rounded-2xl flex items-center gap-2 font-bold shadow-xl transition active:scale-95">
                    <Save size={20} /> Update Banner
                </button>
            </header>

            {success && <div className="mb-6 p-4 bg-green-50 text-green-700 rounded-2xl border border-green-100 flex items-center gap-2"><b>Success!</b> {success}</div>}
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                <form className="lg:col-span-2 space-y-8 bg-white p-10 rounded-[2.5rem] shadow-sm border border-gray-100">
                    <section className="space-y-6">
                        <h3 className="text-xs font-black text-amber-900 uppercase tracking-widest border-b pb-4 mb-6">Promotional Copy</h3>
                        <div className="grid grid-cols-2 gap-6">
                            <div className="col-span-2">
                                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Small Top Badge</label>
                                <input className="w-full bg-gray-50 px-4 py-3 rounded-xl border-none focus:ring-2 focus:ring-amber-500 outline-none text-xs text-amber-900 font-black uppercase tracking-widest" value={formData.badge} onChange={e => setFormData({...formData, badge: e.target.value})} placeholder="e.g. THE ATELIER IN YOUR POCKET" />
                            </div>
                            <div className="col-span-2">
                                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Power Headline</label>
                                <input className="w-full bg-gray-50 px-4 py-3 rounded-xl border-none focus:ring-2 focus:ring-amber-500 outline-none text-xl font-serif" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="e.g. Experience Heritage, Refined for Mobile." />
                            </div>
                            <div className="col-span-2">
                                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Description</label>
                                <textarea rows="4" className="w-full bg-gray-50 px-4 py-3 rounded-xl border-none focus:ring-2 focus:ring-amber-500 outline-none text-sm font-light text-gray-600 leading-relaxed" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Describe the app's exclusive features..." />
                            </div>
                        </div>
                    </section>
                    <section className="space-y-6 pt-4 border-t border-gray-50">
                        <h3 className="text-xs font-black text-amber-900 uppercase tracking-widest border-b pb-4 mb-6">Visual Heritage</h3>
                        <div className="grid grid-cols-2 gap-8">
                            <div>
                                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Section Background Image</label>
                                <label className="relative flex flex-col items-center justify-center w-full aspect-video bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200 hover:border-amber-500 cursor-pointer overflow-hidden group transition">
                                    {formData.backgroundImage ? (
                                        <>
                                            <img src={formData.backgroundImage} className="w-full h-full object-cover" />
                                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                                                <ImageIcon className="text-white" size={24} />
                                            </div>
                                        </>
                                    ) : (
                                        <div className="flex flex-col items-center gap-2 text-gray-400">
                                            <ImageIcon size={32} />
                                            <span className="text-[10px] font-black uppercase">Click to upload background</span>
                                        </div>
                                    )}
                                    <input type="file" className="hidden" onChange={e => handleImageUpload(e, 'background')} />
                                </label>
                                {formData.backgroundImage && (
                                    <button type="button" onClick={() => setFormData({...formData, backgroundImage: ''})} className="mt-3 text-[10px] font-black text-red-500 uppercase tracking-widest hover:text-red-700 transition">Remove Background</button>
                                )}
                            </div>
                        </div>
                    </section>

                    <section className="space-y-6 pt-4 border-t border-gray-50">
                        <h3 className="text-xs font-black text-amber-900 uppercase tracking-widest border-b pb-4 mb-6">Mockup Gallery</h3>
                        <div className="grid grid-cols-4 md:grid-cols-6 gap-4">
                            {formData.mockupImages && formData.mockupImages.map((img, idx) => (
                                <div key={idx} className="relative aspect-[9/16] rounded-xl overflow-hidden border group">
                                    <img src={img} className="w-full h-full object-cover" />
                                    <button 
                                        type="button"
                                        onClick={() => removeImage(idx)}
                                        className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition"
                                    >
                                        <X size={12} strokeWidth={3} />
                                    </button>
                                </div>
                            ))}
                            <label className="aspect-[9/16] border-2 border-dashed rounded-xl flex flex-col items-center justify-center text-gray-400 hover:text-amber-500 hover:border-amber-500 cursor-pointer transition">
                                <ImageIcon size={24} />
                                <span className="text-[8px] font-black uppercase mt-2">Add</span>
                                <input type="file" className="hidden" onChange={handleImageUpload} />
                            </label>
                        </div>
                    </section>

                    <section className="space-y-6 pt-4 border-t border-gray-50">
                        <h3 className="text-xs font-black text-amber-900 uppercase tracking-widest border-b pb-4 mb-6">Store Connection</h3>
                        <div className="flex gap-4">
                            <div className="flex-1">
                                <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">Apple URL</label>
                                <input className="w-full bg-gray-50 px-4 py-2 text-xs rounded-lg" value={formData.appleStoreLink} onChange={e => setFormData({...formData, appleStoreLink: e.target.value})} />
                            </div>
                            <div className="flex-1">
                                <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">Play Store URL</label>
                                <input className="w-full bg-gray-50 px-4 py-2 text-xs rounded-lg" value={formData.playStoreLink} onChange={e => setFormData({...formData, playStoreLink: e.target.value})} />
                            </div>
                        </div>
                    </section>
                </form>

                <div className="space-y-8">
                    <section className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-gray-100 text-center">
                        <h3 className="text-xs font-black text-amber-900 uppercase tracking-widest mb-8">Device Mockup</h3>
                        <div className="relative mx-auto w-48 h-96 bg-gray-100 rounded-[2.5rem] p-2 border-4 border-gray-800 shadow-2xl relative">
                            {formData.mockupImages && formData.mockupImages.length > 0 ? (
                                <img src={formData.mockupImages[0]} className="w-full h-full object-cover rounded-[1.8rem]" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-gray-300"><Smartphone size={40} /></div>
                            )}
                        </div>
                        <p className="mt-4 text-[9px] text-gray-400 font-medium uppercase tracking-widest">Initial Screen View</p>
                    </section>

                    <div className="bg-[#121212] p-8 rounded-[3rem] text-white">
                        <div className="flex items-center gap-2 text-amber-500 text-[8px] font-black tracking-[0.3em] uppercase mb-4">
                            <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                            Active Banner Preview
                        </div>
                        <h4 className="text-[#DBB37C] text-[8px] font-black uppercase tracking-[0.4em] mb-2">{formData.badge || 'BADGE'}</h4>
                        <h2 className="text-2xl font-serif italic mb-4 leading-tight">{formData.title || 'Headline Goes Here.'}</h2>
                        <div className="flex gap-2">
                             <div className="w-20 h-8 bg-black border border-white/10 rounded-lg flex items-center justify-center gap-2"><Apple size={14} /><div className="w-6 h-1 bg-white/20 rounded-full" /></div>
                             <div className="w-20 h-8 bg-black border border-white/10 rounded-lg flex items-center justify-center gap-2"><Play size={12} fill="#DBB37C" /><div className="w-6 h-1 bg-white/20 rounded-full" /></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AppPromoCMS;
