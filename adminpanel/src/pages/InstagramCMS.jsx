import React, { useState, useEffect } from 'react';
import API from '../api';
import { Save, Image as ImageIcon, Instagram, Link as LinkIcon, Plus, Trash2 } from 'lucide-react';
import { API_BASE_URL, getUploadUrl, getImageDisplayUrl } from '../config/urls';

const InstagramCMS = () => {
    const nextId = React.useRef(0);
    const genId = () => `post-${++nextId.current}-${Date.now()}`;
    const [formData, setFormData] = useState({
        badge: 'Visual Dialogue',
        handle: '@srivinayakacollection01',
        posts: [
            { image: '', link: '#', _clientId: genId() },
            { image: '', link: '#', _clientId: genId() },
            { image: '', link: '#', _clientId: genId() },
            { image: '', link: '#', _clientId: genId() }
        ],
        isActive: true
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [imageLoadErrors, setImageLoadErrors] = useState({});

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const { data } = await API.get('/api/cms/instagram');
            if (data) {
                const posts = (Array.isArray(data.posts) ? data.posts : []).map((p, i) => ({
                    ...p,
                    _clientId: p._clientId || genId()
                }));
                setFormData({ ...data, posts });
                setImageLoadErrors({});
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleImageUpload = async (e, index) => {
        const file = e.target.files[0];
        if (!file) return;
        const fm = new FormData();
        fm.append('image', file);
        try {
            const res = await API.post('/api/upload', fm);
            const data = res.data;
            const rawUrl = typeof data === 'string' ? data : (data?.url ?? data?.path ?? data);
            if (!rawUrl) {
                setError('Upload failed: no URL returned');
                return;
            }
            let imageUrl = typeof rawUrl === 'string' && /^https?:\/\//i.test(rawUrl) ? rawUrl : getUploadUrl(rawUrl);
            if (API_BASE_URL.includes('localhost') && imageUrl.includes('backendapis.srivinayakacollections.com')) {
                imageUrl = imageUrl.replace(/^https:\/\/backendapis\.srivinayakacollections\.com/, API_BASE_URL.replace(/\/$/, ''));
            }
            setFormData((prev) => {
                const posts = [...(prev.posts || [])];
                if (posts[index]) posts[index] = { ...posts[index], image: imageUrl };
                return { ...prev, posts };
            });
            setImageLoadErrors((prev) => ({ ...prev, [index]: false }));
        } catch (err) {
            setError('Upload failed');
        }
    };

    const handleImageError = (index) => {
        setImageLoadErrors((prev) => ({ ...prev, [index]: true }));
    };

    const handleLinkChange = (index, value) => {
        const newPosts = [...formData.posts];
        newPosts[index].link = value;
        setFormData({ ...formData, posts: newPosts });
    };

    const addSlot = (e) => {
        if (e) {
            e.preventDefault();
            e.stopPropagation();
        }
        setFormData((prev) => ({
            ...prev,
            posts: [{ image: '', link: '#', _clientId: genId() }, ...(prev.posts || [])]
        }));
    };

    const removeSlot = (index, e) => {
        if (e) e.stopPropagation();
        setFormData((prev) => ({
            ...prev,
            posts: (prev.posts || []).filter((_, i) => i !== index)
        }));
        setImageLoadErrors({});
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSuccess('');
        setError('');
        try {
            const payload = {
                ...formData,
                posts: (formData.posts || []).map((p) => {
                    const { _clientId, ...rest } = p;
                    return {
                        ...rest,
                        image: p.image ? (/^https?:\/\//i.test(p.image) ? p.image : getUploadUrl(p.image)) : '',
                        link: p.link || '#'
                    };
                })
            };
            await API.post('/api/cms/instagram', payload);
            setSuccess('Instagram feed updated successfully');
        } catch (err) {
            setError('Update failed');
        }
    };

    if (loading) return <div className="p-8">Loading...</div>;

    return (
        <div className="p-8 max-w-5xl mx-auto">
            <header className="mb-10 flex justify-between items-center">
                <div>
                    <h1 className="text-4xl font-serif font-black text-gray-900 tracking-tighter uppercase italic">Social Feed CMS</h1>
                    <p className="text-gray-500 mt-2">Manage the Instagram gallery on your homepage.</p>
                </div>
                <button onClick={handleSubmit} className="bg-amber-800 hover:bg-amber-900 text-white px-8 py-3 rounded-2xl flex items-center gap-2 font-bold shadow-xl transition active:scale-95">
                    <Save size={20} /> Sync Feed
                </button>
            </header>

            {success && <div className="mb-6 p-4 bg-green-50 text-green-700 rounded-2xl border border-green-100"><b>Synced!</b> {success}</div>}
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                <div className="lg:col-span-1 space-y-6">
                    <section className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100">
                        <h3 className="text-xs font-black text-amber-900 uppercase tracking-widest border-b pb-4 mb-6">Header Config</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-[10px] font-black text-gray-400 uppercase mb-2">Badge Text</label>
                                <input className="w-full bg-gray-50 px-4 py-2 rounded-xl border border-gray-100 focus:ring-2 focus:ring-amber-500 outline-none text-xs font-bold uppercase tracking-widest" value={formData.badge} onChange={e => setFormData({...formData, badge: e.target.value})} />
                            </div>
                            <div>
                                <label className="block text-[10px] font-black text-gray-400 uppercase mb-2">Instagram Handle</label>
                                <div className="relative">
                                    <Instagram className="absolute left-3 top-1/2 -translate-y-1/2 text-pink-500" size={14} />
                                    <input className="w-full bg-gray-50 pl-10 pr-4 py-2 rounded-xl border border-gray-100 focus:ring-2 focus:ring-amber-500 outline-none font-serif italic" value={formData.handle} onChange={e => setFormData({...formData, handle: e.target.value})} />
                                </div>
                            </div>
                        </div>
                    </section>
                </div>

                <div className="lg:col-span-2">
                    <section className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100">
                        <div className="flex justify-between items-center border-b pb-4 mb-8">
                            <h3 className="text-xs font-black text-amber-900 uppercase tracking-widest">Grid Content</h3>
                            <button type="button" onClick={(e) => addSlot(e)} className="py-2.5 px-5 rounded-2xl border-2 border-dashed border-amber-200 text-amber-800 hover:bg-amber-50 hover:border-amber-300 flex items-center gap-2 font-bold text-sm transition cursor-pointer select-none active:scale-[0.98]">
                                <Plus size={18} /> Add post
                            </button>
                        </div>
                        <div className="grid grid-cols-2 gap-6">
                            {formData.posts.map((post, idx) => (
                                <div key={post._clientId ?? idx} className="p-4 bg-gray-50 rounded-3xl border border-gray-100 relative group">
                                    <div className="absolute -top-3 -left-3 w-8 h-8 rounded-full bg-amber-800 text-white flex items-center justify-center text-xs font-black shadow-lg">{String(idx + 1).padStart(2, '0')}</div>
                                    <button type="button" onClick={(e) => removeSlot(idx, e)} className="absolute -top-2 -right-2 z-[100] w-8 h-8 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center shadow-lg transition cursor-pointer border-2 border-white shrink-0" title="Remove post (delete this slot)">
                                        <Trash2 size={14} />
                                    </button>
                                    <div className="aspect-square bg-white rounded-2xl overflow-hidden mb-4 border border-gray-100 flex items-center justify-center relative group/img z-0">
                                        {post.image && !imageLoadErrors[idx] ? (
                                            <img src={getImageDisplayUrl(post.image)} className="w-full h-full object-cover" alt="" onError={() => handleImageError(idx)} />
                                        ) : (
                                            <ImageIcon size={30} className="text-gray-200" />
                                        )}
                                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover/img:opacity-100 transition flex flex-col items-center justify-center text-white p-2">
                                            <span className="text-[8px] font-black uppercase text-center mb-2">Upload Photo</span>
                                            <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={e => handleImageUpload(e, idx)} />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">Post Link (URL)</label>
                                        <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-gray-100">
                                            <LinkIcon size={12} className="text-gray-300" />
                                            <input className="w-full text-[10px] outline-none" value={post.link} onChange={e => handleLinkChange(idx, e.target.value)} placeholder="https://instagram.com/p/..." />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>
            </div>
            
            <div className="mt-12 bg-[#FCFAF7] p-12 rounded-[3.5rem] text-center border-2 border-dashed border-gray-200 opacity-60">
                <span className="text-[#A67C3D] font-black uppercase tracking-[0.4em] text-[8px] mb-2 block">{formData.badge}</span>
                <h2 className="text-2xl font-serif text-[#2D241E] mb-8 italic underline decoration-[#DBB37C] underline-offset-4">{formData.handle}</h2>
                <div className="flex justify-center gap-2 flex-wrap">
                    {formData.posts.length ? formData.posts.map((post, i) => (
                        <div key={post._clientId ?? i} className="w-12 h-12 rounded-lg bg-gray-200 overflow-hidden">
                            {post.image ? <img src={getImageDisplayUrl(post.image)} className="w-full h-full object-cover" alt="" /> : null}
                        </div>
                    )) : <div className="w-12 h-12 rounded-lg bg-gray-200" />}
                </div>
                <p className="mt-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Live Gallery Footer Preview</p>
            </div>
        </div>
    );
};

export default InstagramCMS;
