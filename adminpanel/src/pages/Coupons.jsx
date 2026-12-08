import React, { useState, useEffect } from 'react';
import API from '../api';
import { Plus, Edit, Trash2, X, AlertTriangle, Eye, ToggleLeft, ToggleRight } from 'lucide-react';

const emptyForm = () => ({ code: '', discountType: 'percent', discountValue: '', minOrderAmount: 0, maxUses: 0, type: 'regular', startDate: '', endDate: '', isActive: true });

const Coupons = () => {
    const [coupons, setCoupons] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [viewCoupon, setViewCoupon] = useState(null);
    const [formData, setFormData] = useState(emptyForm());
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => { fetchAll(); }, []);
    const fetchAll = async () => { setLoading(true); try { const { data } = await API.get('/api/coupons'); setCoupons(data); } catch (e) { setError('Failed to load'); } finally { setLoading(false); } };

    const openModal = (item = null) => {
        setError('');
        if (item) {
            setEditingItem(item);
            setFormData({ code: item.code, discountType: item.discountType, discountValue: item.discountValue, minOrderAmount: item.minOrderAmount, maxUses: item.maxUses, type: item.type || 'regular', startDate: item.startDate ? item.startDate.split('T')[0] : '', endDate: (item.endDate || item.expiryDate) ? (item.endDate || item.expiryDate).toString().split('T')[0] : '', isActive: item.isActive });
        } else { setEditingItem(null); setFormData(emptyForm()); }
        setIsModalOpen(true);
    };
    const closeModal = () => { setIsModalOpen(false); setEditingItem(null); setError(''); };

    const handleSubmit = async (e) => {
        e.preventDefault(); setError('');
        try {
            if (editingItem) { await API.put(`/api/coupons/${editingItem._id}`, formData); }
            else { await API.post('/api/coupons', formData); }
            await fetchAll(); closeModal();
        } catch (err) { setError(err.response?.data?.message || 'Failed to save'); }
    };

    const confirmDelete = async () => {
        try { await API.delete(`/api/coupons/${deleteTarget._id}`); setDeleteTarget(null); await fetchAll(); }
        catch (err) { setDeleteTarget(null); setError(err.response?.data?.message || 'Delete failed'); }
    };

    const toggleActive = async (item) => {
        try { await API.put(`/api/coupons/${item._id}`, { isActive: !item.isActive }); await fetchAll(); }
        catch { setError('Failed to toggle'); }
    };

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Coupons & Discounts</h1>
                    <p className="text-sm text-gray-500 mt-1">Manage discount codes for customers</p>
                </div>
                <button onClick={() => openModal()} className="bg-amber-600 hover:bg-amber-700 text-white px-6 py-2.5 rounded-lg flex items-center gap-2 shadow transition active:scale-95">
                    <Plus size={18} /> Add Coupon
                </button>
            </div>

            {error && !isModalOpen && (<div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex justify-between"><span className="flex items-center gap-2"><AlertTriangle size={16} />{error}</span><button onClick={() => setError('')}><X size={16} /></button></div>)}

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden">
                        <div className="bg-amber-600 px-6 py-4 flex justify-between items-center">
                            <h2 className="text-xl font-bold text-white">{editingItem ? 'Edit Coupon' : 'Add Coupon'}</h2>
                            <button onClick={closeModal} className="text-white hover:bg-white/20 rounded-full p-1"><X size={22} /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            {error && <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded text-sm flex items-center gap-2"><AlertTriangle size={14} />{error}</div>}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="col-span-2">
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">Coupon Code *</label>
                                    <input required className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-500 outline-none uppercase font-mono tracking-widest" placeholder="e.g. SAVE20" value={formData.code} onChange={e => setFormData({ ...formData, code: e.target.value.toUpperCase() })} />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">Discount Type</label>
                                    <select className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-500 outline-none bg-white" value={formData.discountType} onChange={e => setFormData({ ...formData, discountType: e.target.value })}>
                                        <option value="percent">Percentage (%)</option>
                                        <option value="fixed">Fixed Amount (Rs.)</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">Discount Value *</label>
                                    <input required type="number" min="0" className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-500 outline-none" placeholder={formData.discountType === 'percent' ? '20' : '100'} value={formData.discountValue} onChange={e => setFormData({ ...formData, discountValue: e.target.value })} />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">Min Order (Rs.)</label>
                                    <input type="number" min="0" className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-500 outline-none" placeholder="0 = no minimum" value={formData.minOrderAmount} onChange={e => setFormData({ ...formData, minOrderAmount: e.target.value })} />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">Max Uses</label>
                                    <input type="number" min="0" className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-500 outline-none" placeholder="0 = unlimited" value={formData.maxUses} onChange={e => setFormData({ ...formData, maxUses: e.target.value })} />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">Type</label>
                                    <select className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-500 outline-none bg-white" value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value })}>
                                        <option value="regular">Regular (reusable)</option>
                                        <option value="welcome">Welcome (1-time per user)</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">Start Date</label>
                                    <input type="date" className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-500 outline-none" value={formData.startDate} onChange={e => setFormData({ ...formData, startDate: e.target.value })} />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">End Date</label>
                                    <input type="date" className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-500 outline-none" value={formData.endDate} onChange={e => setFormData({ ...formData, endDate: e.target.value })} />
                                </div>
                                <div className="col-span-2 flex items-center gap-3">
                                    <label className="text-sm font-semibold text-gray-700">Active</label>
                                    <button type="button" onClick={() => setFormData({ ...formData, isActive: !formData.isActive })} className={`transition ${formData.isActive ? 'text-green-600' : 'text-gray-400'}`}>
                                        {formData.isActive ? <ToggleRight size={32} /> : <ToggleLeft size={32} />}
                                    </button>
                                </div>
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button type="button" onClick={closeModal} className="flex-1 py-3 border border-gray-300 rounded-lg font-medium text-gray-700">Cancel</button>
                                <button type="submit" className="flex-1 py-3 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-bold">{editingItem ? 'Update' : 'Create'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {viewCoupon && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden">
                        <div className="bg-amber-600 px-6 py-4 flex justify-between items-center">
                            <h2 className="text-xl font-bold text-white">Coupon Details</h2>
                            <button onClick={() => setViewCoupon(null)} className="text-white hover:bg-white/20 rounded-full p-1"><X size={22} /></button>
                        </div>
                        <div className="p-6 space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="col-span-2">
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Coupon Code</p>
                                    <p className="font-mono font-bold text-amber-700 text-lg">{viewCoupon.code}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Type</p>
                                    <p className="text-sm font-medium">{viewCoupon.type === 'welcome' ? 'Welcome (1-time per user)' : 'Regular (reusable)'}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Discount</p>
                                    <p className="text-sm font-medium">{viewCoupon.discountType === 'percent' ? `${viewCoupon.discountValue}%` : `Rs. ${viewCoupon.discountValue}`}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Min Order (Rs.)</p>
                                    <p className="text-sm font-medium">Rs. {viewCoupon.minOrderAmount}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Max Uses / Used</p>
                                    <p className="text-sm font-medium">{viewCoupon.maxUses === 0 ? 'Unlimited' : viewCoupon.maxUses} / {viewCoupon.usedCount}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Start Date</p>
                                    <p className="text-sm font-medium">{viewCoupon.startDate ? new Date(viewCoupon.startDate).toLocaleDateString('en-IN') : '—'}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">End Date</p>
                                    <p className="text-sm font-medium">{viewCoupon.endDate ? new Date(viewCoupon.endDate).toLocaleDateString('en-IN') : (viewCoupon.expiryDate ? new Date(viewCoupon.expiryDate).toLocaleDateString('en-IN') : '—')}</p>
                                </div>
                                <div className="col-span-2">
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Status</p>
                                    <p><span className={viewCoupon.isActive ? 'px-2 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full' : 'px-2 py-1 bg-gray-100 text-gray-500 text-xs font-bold rounded-full'}>{viewCoupon.isActive ? 'Active' : 'Inactive'}</span></p>
                                </div>
                            </div>
                            <div className="flex gap-3 pt-2 border-t border-gray-100">
                                <button type="button" onClick={() => setViewCoupon(null)} className="flex-1 py-3 border border-gray-300 rounded-lg font-medium text-gray-700">Close</button>
                                <button type="button" onClick={() => { setViewCoupon(null); openModal(viewCoupon); }} className="flex-1 py-3 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-bold flex items-center justify-center gap-2"><Edit size={16} /> Edit</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {deleteTarget && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6 text-center">
                        <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4"><Trash2 size={28} className="text-red-600" /></div>
                        <h3 className="text-lg font-bold mb-2">Delete Coupon?</h3>
                        <p className="text-sm text-gray-500 mb-6">Delete <span className="font-semibold font-mono">"{deleteTarget.code}"</span>?</p>
                        <div className="flex gap-3">
                            <button onClick={() => setDeleteTarget(null)} className="flex-1 py-2.5 border border-gray-300 rounded-lg font-medium">Cancel</button>
                            <button onClick={confirmDelete} className="flex-1 py-2.5 bg-red-600 text-white rounded-lg font-bold">Yes, Delete</button>
                        </div>
                    </div>
                </div>
            )}

            <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-200">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            {['Code', 'Coupon Type', 'Value', 'Min Order', 'Max / Used', 'Validity', 'Active', 'Actions'].map(h => (
                                <th key={h} className="px-4 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-widest">{h}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {loading ? <tr><td colSpan="8" className="py-12 text-center text-gray-400">Loading…</td></tr>
                            : coupons.length === 0 ? <tr><td colSpan="8" className="py-12 text-center text-gray-400 italic">No coupons yet.</td></tr>
                                : coupons.map(c => (
                                    <tr key={c._id} className="hover:bg-amber-50/30">
                                        <td className="px-4 py-4 font-mono font-bold text-amber-700 bg-amber-50 rounded">{c.code}</td>
                                        <td className="px-4 py-4 text-sm"><span className={`px-2 py-0.5 rounded text-xs font-bold ${c.type === 'welcome' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'}`}>{c.type === 'welcome' ? 'Welcome' : 'Regular'}</span><span className="text-gray-400 ml-1">·</span><span className="capitalize text-gray-600">{c.discountType}</span></td>
                                        <td className="px-4 py-4 font-semibold">{c.discountType === 'percent' ? `${c.discountValue}%` : `Rs. ${c.discountValue}`}</td>
                                        <td className="px-4 py-4 text-sm">Rs. {c.minOrderAmount}</td>
                                        <td className="px-4 py-4 text-sm">{c.maxUses === 0 ? '∞' : c.maxUses} / {c.usedCount}</td>
                                        <td className="px-4 py-4 text-sm">{c.startDate || c.endDate ? `${c.startDate ? new Date(c.startDate).toLocaleDateString('en-IN') : '—'} to ${c.endDate ? new Date(c.endDate).toLocaleDateString('en-IN') : '—'}` : (c.expiryDate ? new Date(c.expiryDate).toLocaleDateString('en-IN') : '—')}</td>
                                        <td className="px-4 py-4">
                                            <button onClick={() => toggleActive(c)}>
                                                {c.isActive ? <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full">Active</span> : <span className="px-2 py-1 bg-gray-100 text-gray-500 text-xs font-bold rounded-full">Inactive</span>}
                                            </button>
                                        </td>
                                        <td className="px-4 py-4 text-right">
                                            <button onClick={() => setViewCoupon(c)} className="text-gray-600 bg-gray-100 hover:bg-gray-200 p-2 rounded-lg mr-2" title="View"><Eye size={15} /></button>
                                            <button onClick={() => openModal(c)} className="text-amber-600 bg-amber-50 hover:bg-amber-100 p-2 rounded-lg mr-2" title="Edit"><Edit size={15} /></button>
                                            <button onClick={() => setDeleteTarget(c)} className="text-red-500 bg-red-50 hover:bg-red-100 p-2 rounded-lg" title="Delete"><Trash2 size={15} /></button>
                                        </td>
                                    </tr>
                                ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};
export default Coupons;
