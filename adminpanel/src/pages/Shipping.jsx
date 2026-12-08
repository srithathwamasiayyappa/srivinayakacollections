import React, { useState, useEffect } from 'react';
import API from '../api';
import { Plus, Edit, Trash2, X, AlertTriangle, Truck } from 'lucide-react';

const emptyForm = () => ({ name: '', description: '', price: 0, estimatedDays: '', isActive: true });

const Shipping = () => {
    const [methods, setMethods] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [formData, setFormData] = useState(emptyForm());
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => { fetchAll(); }, []);
    const fetchAll = async () => { setLoading(true); try { const { data } = await API.get('/api/shipping'); setMethods(data); } catch { setError('Failed to load'); } finally { setLoading(false); } };

    const openModal = (item = null) => { setError(''); setEditingItem(item); setFormData(item ? { name: item.name, description: item.description, price: item.price, estimatedDays: item.estimatedDays, isActive: item.isActive } : emptyForm()); setIsModalOpen(true); };
    const closeModal = () => { setIsModalOpen(false); setEditingItem(null); setError(''); };

    const handleSubmit = async (e) => {
        e.preventDefault(); setError('');
        try { if (editingItem) { await API.put(`/api/shipping/${editingItem._id}`, formData); } else { await API.post('/api/shipping', formData); } await fetchAll(); closeModal(); }
        catch (err) { setError(err.response?.data?.message || 'Failed to save'); }
    };
    const confirmDelete = async () => { try { await API.delete(`/api/shipping/${deleteTarget._id}`); setDeleteTarget(null); await fetchAll(); } catch { setError('Delete failed'); } };

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <div><h1 className="text-3xl font-bold border-b-2 border-amber-500 pb-1 inline-block">Shipping Methods</h1><p className="text-sm text-gray-500 mt-2">Manage delivery zones and rates</p></div>
                <button onClick={() => openModal()} className="bg-amber-600 hover:bg-amber-700 text-white px-5 py-2 rounded-lg font-bold flex items-center gap-2"><Plus size={18} /> Add Method</button>
            </div>

            {error && !isModalOpen && <div className="mb-4 bg-red-50 text-red-700 px-4 py-3 rounded-lg"><AlertTriangle size={16} className="inline mr-2" />{error}</div>}

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
                        <div className="bg-amber-600 px-6 py-4 flex justify-between items-center"><h2 className="text-xl font-bold text-white">{editingItem ? 'Edit' : 'Add'} Shipping</h2><button onClick={closeModal} className="text-white"><X /></button></div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div><label className="block text-sm font-bold mb-1">Name *</label><input required className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-amber-500" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="Standard Delivery" /></div>
                            <div><label className="block text-sm font-bold mb-1">Cost (Rs.) *</label><input required type="number" min="0" className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-amber-500" value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })} /></div>
                            <div><label className="block text-sm font-bold mb-1">Est. Delivery Time</label><input className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-amber-500" value={formData.estimatedDays} onChange={e => setFormData({ ...formData, estimatedDays: e.target.value })} placeholder="3-5 working days" /></div>
                            <div><label className="block text-sm font-bold mb-1">Description</label><input className="w-full px-3 py-2 border rounded" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} placeholder="Orders above 2000..." /></div>
                            <label className="flex items-center gap-2 pt-2"><input type="checkbox" checked={formData.isActive} onChange={e => setFormData({ ...formData, isActive: e.target.checked })} className="w-4 h-4 accent-amber-600" /> Active visible method</label>
                            <div className="flex gap-2 pt-4"><button type="button" onClick={closeModal} className="flex-1 py-2 border rounded font-bold">Cancel</button><button type="submit" className="flex-1 py-2 bg-amber-600 text-white rounded font-bold">Save</button></div>
                        </form>
                    </div>
                </div>
            )}
            {deleteTarget && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"><div className="bg-white rounded-xl p-6 text-center shadow-lg"><Trash2 size={40} className="text-red-500 mx-auto mb-3" /><h3 className="font-bold text-lg">Delete {deleteTarget.name}?</h3><div className="flex gap-3 mt-6"><button onClick={() => setDeleteTarget(null)} className="flex-1 py-2 border rounded">Cancel</button><button onClick={confirmDelete} className="flex-1 py-2 bg-red-600 text-white rounded font-bold">Delete</button></div></div></div>
            )}

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {loading ? <p className="col-span-3 text-center py-10">Loading...</p> : methods.map(s => (
                    <div key={s._id} className="bg-white rounded-xl border p-5 shadow-sm hover:border-amber-400 transition">
                        <div className="flex justify-between items-start mb-4">
                            <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center text-amber-600"><Truck size={20} /></div><div><h3 className="font-bold text-lg leading-tight">{s.name}</h3><span className={`text-xs font-bold ${s.isActive ? 'text-green-600' : 'text-red-500'}`}>{s.isActive ? 'Active' : 'Disabled'}</span></div></div>
                            <span className="font-black text-xl text-gray-900">{s.price === 0 ? 'FREE' : `Rs. ${s.price}`}</span>
                        </div>
                        <p className="text-sm text-gray-600 border-t pt-3 mb-1"><strong>Time:</strong> {s.estimatedDays}</p>
                        <p className="text-sm text-gray-600 mb-4 h-10">{s.description}</p>
                        <div className="flex gap-2"><button onClick={() => openModal(s)} className="flex-1 py-2 text-sm font-bold bg-gray-50 hover:bg-gray-100 rounded">Edit</button><button onClick={() => setDeleteTarget(s)} className="py-2 px-3 text-red-500 hover:bg-red-50 rounded"><Trash2 size={16} /></button></div>
                    </div>
                ))}
            </div>
        </div>
    );
};
export default Shipping;
