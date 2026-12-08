import React, { useState, useEffect } from 'react';
import API from '../api';
import { Edit, X, AlertTriangle, CheckCircle, Tag } from 'lucide-react';

const STATIC_PAGES = ['About Us', 'Shipping Policy', 'Returns Policy', 'Fabric Care', 'Privacy Policy', 'Terms & Conditions', 'Contact Us', 'Delete Account'];

const Pages = () => {
    const [pages, setPages] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [formData, setFormData] = useState({ title: '', content: '' });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => { fetchAll(); }, []);
    const fetchAll = async () => { setLoading(true); try { const { data } = await API.get('/api/pages'); setPages(data); } catch { setError('Failed to load static pages'); } finally { setLoading(false); } };

    const openModal = (item) => { setError(''); setSuccess(''); setEditingItem(item); setFormData({ title: item.title, content: item.content }); setIsModalOpen(true); };
    const closeModal = () => { setIsModalOpen(false); setEditingItem(null); setError(''); };

    const handleSubmit = async (e) => {
        e.preventDefault(); setError(''); setSuccess('');
        try {
            await API.put(`/api/pages/${editingItem._id}`, formData);
            setSuccess(`Saved changes for ${formData.title}`);
            await fetchAll(); closeModal();
        } catch (err) { setError('Failed to update page content'); }
    };

    return (
        <div className="p-6">
            <h1 className="text-3xl font-bold text-gray-900">Static Pages</h1>
            <p className="text-sm text-gray-500 mt-1 mb-6">Manage content for static website pages</p>

            {success && <div className="mb-4 bg-green-50 text-green-700 px-4 py-3 rounded-lg flex items-center gap-2"><CheckCircle size={16} />{success}</div>}
            {error && !isModalOpen && <div className="mb-4 bg-red-50 text-red-700 px-4 py-3 rounded-lg"><AlertTriangle size={16} className="inline mr-2" />{error}</div>}

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col">
                        <div className="bg-amber-600 px-6 py-4 flex justify-between items-center shrink-0">
                            <h2 className="text-xl font-bold text-white">Edit Page: {editingItem.slug}</h2>
                            <button onClick={closeModal} className="text-white hover:bg-white/20 p-1 rounded-full"><X size={22} /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 flex-1 flex flex-col min-h-0 overflow-y-auto w-full gap-4">
                            {error && <div className="text-red-600 text-sm">{error}</div>}
                            <div>
                                <label className="block text-sm font-semibold mb-1">Page Title</label>
                                <input
                                    required
                                    className="w-full px-4 py-2 border border-gray-300 rounded focus:ring-amber-500 focus:border-amber-500 outline-none"
                                    value={formData.title}
                                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                                />
                            </div>

                            <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-[400px]">
                                <div className="flex flex-col">
                                    <label className="block text-sm font-semibold mb-1">Content (HTML/Markdown supported)</label>
                                    <textarea
                                        required
                                        className="w-full flex-1 font-mono text-sm p-4 border border-gray-300 bg-gray-50 rounded focus:ring-1 focus:ring-amber-500 outline-none"
                                        value={formData.content}
                                        onChange={e => setFormData({ ...formData, content: e.target.value })}
                                    />
                                </div>

                                <div className="flex flex-col">
                                    <label className="block text-sm font-semibold mb-1">Live Preview</label>
                                    <div className="w-full flex-1 border border-gray-200 rounded-xl bg-white px-4 py-4 overflow-auto">
                                        <h3 className="text-lg font-bold text-gray-900 mb-3">
                                            {formData.title || editingItem?.title || 'Preview title'}
                                        </h3>
                                        <div
                                            className="prose prose-sm max-w-none text-gray-700"
                                            dangerouslySetInnerHTML={{
                                                __html: (formData.content && formData.content.trim())
                                                    ? formData.content
                                                    : '<p class=\"text-gray-400\">Start typing content to see a live preview here.</p>',
                                            }}
                                        />
                                    </div>
                                </div>
                            </div>
                            <div className="flex justify-end gap-3 mt-4 shrink-0"><button type="button" onClick={closeModal} className="px-6 py-2.5 border rounded-lg font-bold">Cancel</button><button type="submit" className="px-8 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-bold">Save Changes</button></div>
                        </form>
                    </div>
                </div>
            )}

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {loading ? <p className="col-span-3 text-gray-500 py-10 text-center">Loading pages...</p> : pages.map(p => (
                    <div key={p._id} className="bg-white p-5 rounded-xl border border-gray-200 flex flex-col justify-between hover:shadow-md transition">
                        <div>
                            <div className="flex items-center gap-2 mb-3"><Tag size={18} className="text-amber-500" /><h3 className="font-bold text-lg">{p.title}</h3></div>
                            <code className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">/{p.slug}</code>
                            <p className="text-sm text-gray-500 mt-3 line-clamp-2">{p.content.replace(/<[^>]+>/g, '') || 'No content provided yet.'}</p>
                        </div>
                        <button onClick={() => openModal(p)} className="mt-4 w-full flex items-center justify-center gap-2 bg-amber-50 hover:bg-amber-100 text-amber-700 font-bold py-2.5 rounded-lg transition"><Edit size={16} /> Edit Content</button>
                    </div>
                ))}
            </div>
        </div>
    );
};
export default Pages;
