import React, { useState, useEffect } from 'react';
import API from '../api';
import { Plus, Edit, Trash2, X, AlertTriangle, ToggleLeft, ToggleRight, MessageCircle } from 'lucide-react';

const emptyForm = () => ({ question: '', answer: '', category: 'General', order: 0, isActive: true });
const CATEGORIES = ['General', 'Shipping', 'Returns', 'Payment', 'Products'];

const FAQs = () => {
    const [faqs, setFaqs] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [formData, setFormData] = useState(emptyForm());
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => { fetchAll(); }, []);
    const fetchAll = async () => { setLoading(true); try { const { data } = await API.get('/api/faqs'); setFaqs(data); } catch { setError('Failed to load FAQs'); } finally { setLoading(false); } };

    const openModal = (item = null) => { setError(''); setEditingItem(item); setFormData(item ? { question: item.question, answer: item.answer, category: item.category, order: item.order, isActive: item.isActive } : emptyForm()); setIsModalOpen(true); };
    const closeModal = () => { setIsModalOpen(false); setEditingItem(null); setError(''); };

    const handleSubmit = async (e) => {
        e.preventDefault(); setError('');
        try { if (editingItem) { await API.put(`/api/faqs/${editingItem._id}`, formData); } else { await API.post('/api/faqs', formData); } await fetchAll(); closeModal(); }
        catch (err) { setError(err.response?.data?.message || 'Failed to save'); }
    };
    const confirmDelete = async () => { try { await API.delete(`/api/faqs/${deleteTarget._id}`); setDeleteTarget(null); await fetchAll(); } catch { setError('Delete failed'); } };

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <div><h1 className="text-3xl font-bold text-gray-900">FAQs</h1><p className="text-sm text-gray-500 mt-1">Manage frequently asked questions</p></div>
                <button onClick={() => openModal()} className="bg-amber-600 hover:bg-amber-700 text-white px-6 py-2.5 rounded-lg flex items-center gap-2 shadow"><Plus size={18} /> Add FAQ</button>
            </div>

            {error && !isModalOpen && <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex justify-between"><span className="flex items-center gap-2"><AlertTriangle size={16} />{error}</span><button onClick={() => setError('')}><X size={16} /></button></div>}

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg">
                        <div className="bg-amber-600 px-6 py-4 flex justify-between items-center rounded-t-xl">
                            <h2 className="text-xl font-bold text-white">{editingItem ? 'Edit FAQ' : 'Add FAQ'}</h2>
                            <button onClick={closeModal} className="text-white hover:bg-white/20 rounded-full p-1"><X size={22} /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            {error && <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded text-sm flex items-center gap-2"><AlertTriangle size={14} />{error}</div>}
                            <div><label className="block text-sm font-semibold text-gray-700 mb-1">Question *</label><input required className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-500 outline-none" placeholder="e.g. How long does shipping take?" value={formData.question} onChange={e => setFormData({ ...formData, question: e.target.value })} /></div>
                            <div><label className="block text-sm font-semibold text-gray-700 mb-1">Answer *</label><textarea required rows="4" className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-500 outline-none resize-none" placeholder="Write answer here..." value={formData.answer} onChange={e => setFormData({ ...formData, answer: e.target.value })} /></div>
                            <div className="grid grid-cols-2 gap-4">
                                <div><label className="block text-sm font-semibold text-gray-700 mb-1">Category</label><select className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-500 outline-none bg-white" value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })}>{CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
                                <div><label className="block text-sm font-semibold text-gray-700 mb-1">Display Order</label><input type="number" className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-500 outline-none" value={formData.order} onChange={e => setFormData({ ...formData, order: e.target.value })} /></div>
                            </div>
                            <div className="flex items-center gap-3 pt-2"><label className="text-sm font-semibold text-gray-700">Active</label><button type="button" onClick={() => setFormData({ ...formData, isActive: !formData.isActive })} className={formData.isActive ? 'text-green-600' : 'text-gray-400'}>{formData.isActive ? <ToggleRight size={32} /> : <ToggleLeft size={32} />}</button></div>
                            <div className="flex gap-3 pt-4"><button type="button" onClick={closeModal} className="flex-1 py-3 border border-gray-300 rounded-lg font-medium">Cancel</button><button type="submit" className="flex-1 py-3 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-bold">{editingItem ? 'Update' : 'Create'}</button></div>
                        </form>
                    </div>
                </div>
            )}

            {deleteTarget && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6 text-center">
                        <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4"><Trash2 size={28} className="text-red-600" /></div>
                        <h3 className="text-lg font-bold mb-2">Delete FAQ?</h3><p className="text-sm text-gray-500 mb-6">Permanently remove this FAQ.</p>
                        <div className="flex gap-3"><button onClick={() => setDeleteTarget(null)} className="flex-1 py-2.5 border border-gray-300 rounded-lg font-medium">Cancel</button><button onClick={confirmDelete} className="flex-1 py-2.5 bg-red-600 text-white rounded-lg font-bold">Yes, Delete</button></div>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {loading ? <div className="col-span-2 text-center text-gray-500 py-10">Loading...</div> : faqs.length === 0 ? <div className="col-span-2 text-center text-gray-500 py-10 italic">No FAQs yet.</div> :
                    faqs.map(faq => (
                        <div key={faq._id} className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex flex-col justify-between">
                            <div>
                                <div className="flex justify-between items-start mb-2">
                                    <span className="px-2 py-1 bg-blue-50 text-blue-700 text-xs font-bold rounded">{faq.category} · Ord: {faq.order}</span>
                                    {faq.isActive ? <span className="px-2 py-1 bg-green-50 text-green-700 text-xs font-bold rounded">Active</span> : <span className="px-2 py-1 bg-gray-100 text-gray-500 text-xs font-bold rounded">Inactive</span>}
                                </div>
                                <h3 className="font-bold text-gray-900 flex items-start gap-2 text-lg leading-tight mb-2"><MessageCircle size={20} className="text-amber-500 mt-1 shrink-0" /> {faq.question}</h3>
                                <p className="text-sm text-gray-600 pl-7">{faq.answer}</p>
                            </div>
                            <div className="flex gap-2 mt-4 pl-7 border-t pt-3">
                                <button onClick={() => openModal(faq)} className="text-amber-600 font-bold text-sm flex items-center gap-1 hover:underline"><Edit size={14} /> Edit</button>
                                <span className="text-gray-300">|</span>
                                <button onClick={() => setDeleteTarget(faq)} className="text-red-600 font-bold text-sm flex items-center gap-1 hover:underline"><Trash2 size={14} /> Delete</button>
                            </div>
                        </div>
                    ))}
            </div>
        </div>
    );
};
export default FAQs;
