import React, { useState, useEffect } from 'react';
import API from '../api';
import { Plus, Edit, Trash2, X, AlertTriangle, Image as ImageIcon, ToggleLeft, ToggleRight, Layout, ExternalLink, ShoppingBag, Flower2 } from 'lucide-react';
import { getUploadUrl } from '../config/urls';

const emptyForm = () => ({
    title: '',
    subtitle: 'Curated Heritage',
    description: 'Ancient techniques met by modern consciousness. Discover heirlooms that transcend generations, woven by the master artisans of India.',
    imageUrl: '',
    sideImageUrl: '',
    sideImageUrls: [],
    linkUrl: '/products',
    primaryBtnText: 'Explore Atelier',
    secondaryBtnText: 'Our Philosophy',
    secondaryBtnLink: '/about',
    position: 0,
    isActive: true
});

const Banners = () => {
    const [banners, setBanners] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [formData, setFormData] = useState(emptyForm());
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);
    const [currentPreviewIdx, setCurrentPreviewIdx] = useState(0);

    useEffect(() => { fetchAll(); }, []);
    const fetchAll = async () => {
        setLoading(true);
        try {
            const { data } = await API.get('/api/banners');
            setBanners(data);
        } catch {
            setError('Failed to load banners');
        } finally {
            setLoading(false);
        }
    };

    // Auto-change side image in preview
    useEffect(() => {
        if (!formData.sideImageUrls?.length) {
            setCurrentPreviewIdx(0);
            return;
        }
        const interval = setInterval(() => {
            setCurrentPreviewIdx(prev => (prev + 1) % formData.sideImageUrls.length);
        }, 3000);
        return () => clearInterval(interval);
    }, [formData.sideImageUrls]);

    const openModal = (item = null) => {
        setError('');
        setEditingItem(item);
        if (item) {
            setFormData({
                title: item.title || '',
                subtitle: item.subtitle || 'Curated Heritage',
                description: item.description || '',
                imageUrl: item.imageUrl || '',
                sideImageUrl: item.sideImageUrl || '',
                sideImageUrls: item.sideImageUrls || [],
                linkUrl: item.linkUrl || '/products',
                primaryBtnText: item.primaryBtnText || 'Explore Atelier',
                secondaryBtnText: item.secondaryBtnText || 'Our Philosophy',
                secondaryBtnLink: item.secondaryBtnLink || '/about',
                position: item.position || 0,
                isActive: item.isActive ?? true
            });
        } else {
            setFormData(emptyForm());
        }
        setIsModalOpen(true);
    };

    const closeModal = () => { setIsModalOpen(false); setEditingItem(null); setError(''); };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            if (editingItem) {
                await API.put(`/api/banners/${editingItem._id}`, formData);
            } else {
                await API.post('/api/banners', formData);
            }
            await fetchAll();
            closeModal();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to save banner');
        }
    };

    const confirmDelete = async () => {
        try {
            await API.delete(`/api/banners/${deleteTarget._id}`);
            setDeleteTarget(null);
            await fetchAll();
        } catch {
            setDeleteTarget(null);
            setError('Delete failed');
        }
    };

    const handleImageUpload = async (e, field) => {
        const file = e.target.files[0];
        if (!file) return;
        const fm = new FormData();
        fm.append('image', file);
        try {
            const { data } = await API.post('/api/upload', fm);
            const url = getUploadUrl(data);
            if (field === 'sideImageUrls') {
                setFormData(prev => ({ 
                    ...prev, 
                    sideImageUrls: [...prev.sideImageUrls, url],
                    sideImageUrl: prev.sideImageUrls.length === 0 ? url : prev.sideImageUrl
                }));
            } else {
                setFormData(prev => ({ ...prev, [field]: url }));
            }
        } catch {
            setError('Upload failed');
        }
    };

    const removeSideImage = (index) => {
        setFormData(prev => {
            const newImages = prev.sideImageUrls.filter((_, i) => i !== index);
            return {
                ...prev,
                sideImageUrls: newImages,
                sideImageUrl: newImages[0] || prev.sideImageUrl
            };
        });
    };

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Hero Banners & Sliders</h1>
                    <p className="text-sm text-gray-500 mt-1">Manage pin-to-pin content for website and mobile hero sections</p>
                </div>
                <button onClick={() => openModal()} className="bg-amber-800 hover:bg-amber-900 text-white px-6 py-3 rounded-2xl flex items-center gap-2 font-bold shadow-lg transition active:scale-95">
                    <Plus size={20} /> New Hero Section
                </button>
            </div>

            {error && !isModalOpen && (
                <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex justify-between">
                    <span className="flex items-center gap-2"><AlertTriangle size={16} />{error}</span>
                    <button onClick={() => setError('')}><X size={16} /></button>
                </div>
            )}

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/60 z-[9999] flex items-center justify-center p-4 backdrop-blur-md overflow-hidden">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-[95vw] h-[90vh] flex flex-col transition-all">
                        {/* Modal Header */}
                        <div className="bg-amber-900 px-8 py-5 flex justify-between items-center rounded-t-3xl shrink-0">
                            <div className="flex items-center gap-3">
                                <Layout className="text-amber-200" />
                                <h2 className="text-xl font-bold text-white uppercase tracking-widest">{editingItem ? 'Customize Hero Atelier' : 'Create New Boutique Banner'}</h2>
                            </div>
                            <button onClick={closeModal} className="text-white hover:bg-white/20 rounded-full p-2 h-10 w-10 flex items-center justify-center transition"><X size={24} /></button>
                        </div>

                        <div className="flex flex-1 min-h-0">
                            {/* Scrollable Form Column */}
                            <form onSubmit={handleSubmit} id="bannerForm" className="w-[450px] overflow-y-auto p-8 border-r border-gray-100 bg-gray-50/50 space-y-8 no-scrollbar">
                                <section className="space-y-4">
                                    <h3 className="text-xs font-black text-amber-900 uppercase tracking-widest border-b pb-2">Text Content</h3>
                                    <div>
                                        <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">Mini Title (Tagline)</label>
                                        <input required className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-amber-500 outline-none text-sm" placeholder="e.g. Curated Heritage" value={formData.subtitle} onChange={e => setFormData({ ...formData, subtitle: e.target.value })} />
                                    </div>
                                    <div>
                                        <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">Main Headline *</label>
                                        <input required className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-amber-500 outline-none text-lg font-serif" placeholder="The Eternal Heritage Collection" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} />
                                    </div>
                                    <div>
                                        <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">Description Paragraph</label>
                                        <textarea rows="4" className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-amber-500 outline-none text-sm leading-relaxed" placeholder="Detailed brand story..." value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} />
                                    </div>
                                </section>

                                <section className="space-y-4 pt-4 border-t border-gray-200">
                                    <h3 className="text-xs font-black text-amber-900 uppercase tracking-widest border-b pb-2">Visual Heritage</h3>
                                    <div>
                                        <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">Main Background Image *</label>
                                        <div className="flex flex-col gap-2">
                                            <input type="file" accept="image/*" className="w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-amber-50 file:text-amber-700 hover:file:bg-amber-100" onChange={e => handleImageUpload(e, 'imageUrl')} />
                                            {formData.imageUrl && <div className="text-[10px] text-gray-400 truncate mt-1">{formData.imageUrl}</div>}
                                        </div>
                                    </div>
                                    
                                    <div>
                                        <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">Floating Side Image Gallery</label>
                                        <div className="grid grid-cols-3 gap-2 mb-2">
                                            {formData.sideImageUrls && formData.sideImageUrls.map((img, idx) => (
                                                <div key={idx} className="relative aspect-[4/5] rounded-lg overflow-hidden border group">
                                                    <img src={img} className="w-full h-full object-cover" />
                                                    <button type="button" onClick={() => removeSideImage(idx)} className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition"><X size={10} /></button>
                                                </div>
                                            ))}
                                            <label className="aspect-[4/5] border-2 border-dashed border-gray-200 rounded-lg flex flex-col items-center justify-center text-gray-400 hover:text-amber-500 hover:border-amber-500 cursor-pointer transition">
                                                <Plus size={16} />
                                                <span className="text-[8px] font-bold uppercase mt-1">Add</span>
                                                <input type="file" className="hidden" onChange={e => handleImageUpload(e, 'sideImageUrls')} />
                                            </label>
                                        </div>
                                        <div className="bg-amber-50 p-3 rounded-xl border border-amber-100 mb-4">
                                            <p className="text-[9px] text-amber-800 leading-relaxed font-bold uppercase italic"><span className="text-amber-600 tracking-widest font-black">✦ Pro Tip:</span> Upload multiple side images to enable the auto-changing slider effect in the hero section.</p>
                                        </div>
                                    </div>
                                </section>

                                <section className="space-y-4 pt-4 border-t border-gray-200">
                                    <h3 className="text-xs font-black text-amber-900 uppercase tracking-widest border-b pb-2">Interactive Hooks</h3>
                                    <div className="grid grid-cols-1 gap-4">
                                        <div className="p-4 bg-white border border-gray-100 rounded-2xl">
                                            <label className="block text-[11px] font-bold text-amber-800 uppercase tracking-wider mb-2">Primary Action (Gold Button)</label>
                                            <div className="space-y-3">
                                                <input className="w-full px-3 py-2 bg-gray-50 rounded-lg text-xs" placeholder="Button Name (e.g. Explore Now)" value={formData.primaryBtnText} onChange={e => setFormData({ ...formData, primaryBtnText: e.target.value })} />
                                                <input className="w-full px-3 py-2 bg-gray-50 rounded-lg text-xs" placeholder="Destination URL (e.g. /products)" value={formData.linkUrl} onChange={e => setFormData({ ...formData, linkUrl: e.target.value })} />
                                            </div>
                                        </div>
                                        <div className="p-4 bg-white border border-gray-100 rounded-2xl">
                                            <label className="block text-[11px] font-bold text-amber-800 uppercase tracking-wider mb-2">Secondary Action (Ghost Button)</label>
                                            <div className="space-y-3">
                                                <input className="w-full px-3 py-2 bg-gray-50 rounded-lg text-xs" placeholder="Button Name (e.g. Our Story)" value={formData.secondaryBtnText} onChange={e => setFormData({ ...formData, secondaryBtnText: e.target.value })} />
                                                <input className="w-full px-3 py-2 bg-gray-50 rounded-lg text-xs" placeholder="Destination URL (e.g. /about)" value={formData.secondaryBtnLink} onChange={e => setFormData({ ...formData, secondaryBtnLink: e.target.value })} />
                                            </div>
                                        </div>
                                    </div>
                                </section>

                                <section className="space-y-4 pt-4 border-t border-gray-200">
                                    <h3 className="text-xs font-black text-amber-900 uppercase tracking-widest border-b pb-2">Display Controls</h3>
                                    <div className="flex items-center justify-between">
                                        <div className="flex-1">
                                            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2">Position Order</label>
                                            <input type="number" className="w-20 px-3 py-2 bg-white border rounded-lg" value={formData.position} onChange={e => setFormData({ ...formData, position: parseInt(e.target.value) })} />
                                        </div>
                                        <div className="text-right">
                                            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2">Publish Status</label>
                                            <button type="button" onClick={() => setFormData({ ...formData, isActive: !formData.isActive })} className={`${formData.isActive ? 'text-green-600' : 'text-gray-400'} transition-colors`}>
                                                {formData.isActive ? <ToggleRight size={44} /> : <ToggleLeft size={44} />}
                                            </button>
                                        </div>
                                    </div>
                                </section>
                            </form>

                            {/* Sticky Real-time Preview Column */}
                            <div className="flex-1 bg-gray-900 p-12 overflow-hidden flex flex-col justify-center relative">
                                <div className="absolute top-8 left-8 flex items-center gap-2 text-white/40 uppercase tracking-[0.3em] font-black text-[10px]">
                                    <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                                    Live Boutique Preview
                                </div>

                                <div className="w-full max-w-[1200px] aspect-[16/8] bg-black/40 rounded-[3rem] overflow-hidden relative border border-white/10 shadow-3xl mx-auto">
                                    <div className="absolute inset-0">
                                        {formData.imageUrl ? (
                                            <img src={formData.imageUrl} className="w-full h-full object-cover opacity-80" alt="bg" />
                                        ) : (
                                            <div className="w-full h-full bg-gradient-to-r from-gray-800 to-gray-900 flex items-center justify-center">
                                                <ImageIcon size={64} className="text-white/10" />
                                            </div>
                                        )}
                                        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent" />
                                    </div>

                                    <div className="relative h-full flex items-center px-16">
                                        <div className="grid grid-cols-2 w-full gap-12 items-center">
                                            <div className="max-w-xl">
                                                <span className="text-amber-500 font-black text-[10px] uppercase tracking-[0.5em] mb-4 block drop-shadow-sm">{formData.subtitle || 'Tagline'}</span>
                                                <h1 className="text-5xl font-serif text-white leading-tight mb-6 drop-shadow-2xl">{formData.title || 'Master Headline'}</h1>
                                                <p className="text-sm text-white/70 mb-10 leading-relaxed font-light line-clamp-3">{formData.description || 'Paragraph content will appear here...'}</p>

                                                <div className="flex gap-4">
                                                    <div className="bg-black/95 text-white p-3 rounded-2xl flex items-center gap-4 border border-white/10 min-w-[200px]">
                                                        <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#DBB37C]/10"><ShoppingBag size={20} className="text-[#DBB37C]" /></div>
                                                        <div className="flex flex-col"><span className="text-[8px] font-black uppercase tracking-widest text-amber-500 mb-0.5">Primary</span><p className="font-serif text-sm">{formData.primaryBtnText}</p></div>
                                                    </div>
                                                    <div className="bg-white/5 backdrop-blur-md text-white p-3 rounded-2xl flex items-center gap-4 border border-white/10 min-w-[200px]">
                                                        <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/5"><Flower2 size={20} className="text-white/40" /></div>
                                                        <div className="flex flex-col"><span className="text-[8px] font-black uppercase tracking-widest text-white/30 mb-0.5">Secondary</span><p className="font-serif text-sm">{formData.secondaryBtnText}</p></div>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="relative h-full flex items-center justify-end">
                                                <div className="w-[300px] aspect-[4/5] bg-white/5 rounded-[2rem] border-4 border-white/10 overflow-hidden shadow-2xl relative">
                                                    {formData.sideImageUrls && formData.sideImageUrls.length > 0 ? (
                                                        formData.sideImageUrls.map((img, idx) => (
                                                            <img 
                                                                key={idx}
                                                                src={img} 
                                                                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-[1500ms] ${idx === currentPreviewIdx ? 'opacity-100' : 'opacity-0'}`} 
                                                                alt={`side-${idx}`} 
                                                            />
                                                        ))
                                                    ) : formData.sideImageUrl ? (
                                                        <img src={formData.sideImageUrl} className="w-full h-full object-cover" alt="side" />
                                                    ) : (
                                                        <div className="w-full h-full flex items-center justify-center flex-col text-white/10 gap-2">
                                                            <ImageIcon size={40} />
                                                            <span className="text-[10px] uppercase tracking-widest font-black">Side Profile</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Modal Actions */}
                        <div className="px-8 py-5 bg-white border-t border-gray-100 flex justify-end gap-3 rounded-b-3xl shrink-0">
                            <button onClick={closeModal} className="px-8 py-3 rounded-xl border border-gray-200 hover:bg-gray-50 font-bold text-sm transition">Cancel</button>
                            <button type="submit" form="bannerForm" className="px-12 py-3 bg-amber-800 hover:bg-amber-900 text-white rounded-xl font-bold text-sm shadow-xl transition active:scale-95">
                                {editingItem ? 'Publish Updates' : 'Launch Hero Section'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {deleteTarget && (
                <div className="fixed inset-0 bg-black/50 z-[10000] flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8 text-center">
                        <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6"><Trash2 size={36} className="text-red-600" /></div>
                        <h3 className="text-2xl font-bold mb-3 text-gray-900">Archive this Banner?</h3>
                        <p className="text-gray-500 mb-8 leading-relaxed">This will remove the heritage collection <span className="font-black text-gray-800 block mt-1">"{deleteTarget.title}"</span> from the live platform.</p>
                        <div className="flex gap-4">
                            <button onClick={() => setDeleteTarget(null)} className="flex-1 py-4 border border-gray-200 rounded-2xl font-bold text-sm hover:bg-gray-50 transition">Keep Legacy</button>
                            <button onClick={confirmDelete} className="flex-1 py-4 bg-red-600 hover:bg-red-700 text-white rounded-2xl font-bold text-sm shadow-lg shadow-red-200 transition active:scale-95">Yes, Delete</button>
                        </div>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {loading ? (
                    [1, 2, 3].map(i => <div key={i} className="h-80 bg-gray-100 rounded-3xl animate-pulse" />)
                ) : banners.length === 0 ? (
                    <div className="col-span-3 py-32 text-center bg-gray-50 rounded-[3rem] border-2 border-dashed border-gray-200">
                        <Layout size={64} className="text-gray-200 mx-auto mb-6" />
                        <h3 className="text-xl font-bold text-gray-400">Your Boutique is Empty</h3>
                        <p className="text-gray-400 mt-1">Click "New Hero Section" to start crafting your digital storefront.</p>
                    </div>
                ) : banners.map(b => (
                    <div key={b._id} className="group bg-white rounded-[2.5rem] shadow-sm hover:shadow-2xl border border-gray-100 overflow-hidden transition-all duration-500">
                        <div className="relative h-64 overflow-hidden">
                            {b.imageUrl ? (
                                <img src={b.imageUrl} alt={b.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-[2s]" />
                            ) : (
                                <div className="w-full h-full bg-gray-100 flex items-center justify-center text-gray-300"><ImageIcon size={48} /></div>
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-6">
                                <span className="text-amber-400 font-bold text-[8px] uppercase tracking-[0.3em] mb-1">{b.subtitle}</span>
                                <h3 className="text-white font-serif text-2xl drop-shadow-lg">{b.title}</h3>
                            </div>
                            <div className="absolute top-4 right-4">
                                {b.isActive ? (
                                    <span className="px-4 py-1.5 bg-green-500 text-white text-[9px] font-black rounded-full uppercase tracking-widest shadow-lg">Live</span>
                                ) : (
                                    <span className="px-4 py-1.5 bg-gray-500 text-white text-[9px] font-black rounded-full uppercase tracking-widest shadow-lg">Draft</span>
                                )}
                            </div>
                        </div>
                        <div className="p-8">
                            <div className="flex items-center gap-6 mb-6 text-xs text-gray-400 font-bold uppercase tracking-widest border-b pb-4 border-gray-50">
                                <div className="flex items-center gap-2 truncate max-w-[150px]"><ExternalLink size={12} /> {b.linkUrl}</div>
                            </div>
                            <div className="flex gap-3">
                                <button onClick={() => openModal(b)} className="flex-1 py-4 bg-amber-50 hover:bg-amber-100 text-amber-900 rounded-2xl text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all">
                                    <Edit size={16} /> Customize
                                </button>
                                <button onClick={() => setDeleteTarget(b)} className="p-4 bg-red-50 hover:bg-red-100 text-red-600 rounded-2xl transition-all">
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Banners;
