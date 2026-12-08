import React, { useState, useEffect } from 'react';
import API from '../api';
import { Plus, Edit, Trash2, X, AlertTriangle, ToggleLeft, ToggleRight, ShieldCheck, Wind, Truck, RefreshCcw, Star, Heart, Award, CheckCircle } from 'lucide-react';

const emptyForm = () => ({ title: '', description: '', icon: 'ShieldCheck', position: 0, isActive: true });

const icons = {
    ShieldCheck: <ShieldCheck size={24} />,
    Wind: <Wind size={24} />,
    Truck: <Truck size={24} />,
    RefreshCcw: <RefreshCcw size={24} />,
    Star: <Star size={24} />,
    Heart: <Heart size={24} />,
    Award: <Award size={24} />,
    CheckCircle: <CheckCircle size={24} />
};

const BrandValues = () => {
    const [values, setValues] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [formData, setFormData] = useState(emptyForm());
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => { fetchAll(); }, []);
    const fetchAll = async () => {
        setLoading(true);
        try {
            const { data } = await API.get('/api/brand-values');
            setValues(data);
        } catch {
            setError('Failed to load brand values');
        } finally {
            setLoading(false);
        }
    };

    const openModal = (item = null) => {
        setError('');
        setEditingItem(item);
        setFormData(item ? { ...item } : emptyForm());
        setIsModalOpen(true);
    };

    const closeModal = () => { setIsModalOpen(false); setEditingItem(null); setError(''); };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            if (editingItem) {
                await API.put(`/api/brand-values/${editingItem._id}`, formData);
            } else {
                await API.post('/api/brand-values', formData);
            }
            await fetchAll();
            closeModal();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to save');
        }
    };

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Brand Trust Values</h1>
                    <p className="text-sm text-gray-500 mt-1">Manage the 4 trust icons on the website homepage</p>
                </div>
            </div>

            {error && !isModalOpen && (
                <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex justify-between">
                    <span className="flex items-center gap-2"><AlertTriangle size={16} />{error}</span>
                    <button onClick={() => setError('')}><X size={16} /></button>
                </div>
            )}

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
                        <div className="bg-amber-800 px-6 py-4 flex justify-between items-center rounded-t-xl">
                            <h2 className="text-xl font-bold text-white">Edit Trust Value</h2>
                            <button onClick={closeModal} className="text-white hover:bg-white/20 rounded-full p-1"><X size={22} /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Title *</label>
                                <input required className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-500 outline-none" placeholder="e.g. Purity Guaranteed" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Description *</label>
                                <textarea required className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-500 outline-none h-20" placeholder="Short description..." value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Icon Choice</label>
                                <div className="grid grid-cols-4 gap-2">
                                    {Object.keys(icons).map(iconName => (
                                        <button
                                            key={iconName}
                                            type="button"
                                            onClick={() => setFormData({ ...formData, icon: iconName })}
                                            className={`p-3 rounded-lg border flex items-center justify-center transition-all ${formData.icon === iconName ? 'bg-amber-100 border-amber-600 text-amber-900 shadow-inner' : 'bg-gray-50 border-gray-200 text-gray-400 hover:bg-gray-100'}`}
                                        >
                                            {icons[iconName]}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="flex items-center justify-between pt-2">
                                <div className="flex items-center gap-3">
                                    <label className="text-sm font-semibold text-gray-700">Display Active</label>
                                    <button type="button" onClick={() => setFormData({ ...formData, isActive: !formData.isActive })} className={formData.isActive ? 'text-green-600' : 'text-gray-400'}>
                                        {formData.isActive ? <ToggleRight size={32} /> : <ToggleLeft size={32} />}
                                    </button>
                                </div>
                                <div>
                                    <label className="text-sm font-semibold text-gray-700 mr-2">Pos:</label>
                                    <input type="number" className="w-16 px-2 py-1 border rounded" value={formData.position} onChange={e => setFormData({ ...formData, position: parseInt(e.target.value) })} />
                                </div>
                            </div>
                            <div className="flex gap-3 pt-4">
                                <button type="button" onClick={closeModal} className="flex-1 py-3 border border-gray-300 rounded-lg font-medium">Cancel</button>
                                <button type="submit" className="flex-1 py-3 bg-amber-800 hover:bg-amber-900 text-white rounded-lg font-bold shadow-lg">Save Value</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {loading ? (
                    [1, 2, 3, 4].map(i => <div key={i} className="h-48 bg-gray-100 rounded-xl animate-pulse" />)
                ) : values.map(v => (
                    <div key={v._id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col items-center text-center group hover:shadow-md transition-shadow">
                        <div className="w-16 h-16 bg-amber-50 rounded-2xl flex items-center justify-center mb-4 text-amber-800 group-hover:rotate-12 transition-transform duration-500 border border-amber-100">
                            {icons[v.icon] || <ShieldCheck size={24} />}
                        </div>
                        <h3 className="font-bold text-gray-900 uppercase tracking-tighter text-lg leading-tight mb-2 italic">{v.title}</h3>
                        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest leading-relaxed mb-6 flex-1">{v.description}</p>
                        
                        <div className="flex gap-2 w-full pt-4 border-t border-gray-50">
                            <button onClick={() => openModal(v)} className="flex-1 py-2 bg-amber-50 text-amber-800 rounded-lg text-xs font-bold hover:bg-amber-100 transition">Edit</button>
                            {!v.isActive && <span className="px-2 py-1 bg-gray-100 text-gray-400 text-[10px] rounded uppercase font-bold self-center">Hidden</span>}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default BrandValues;
