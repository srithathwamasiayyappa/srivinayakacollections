import React, { useState, useEffect, useContext } from 'react';
import API from '../api';
import { AuthContext } from '../context/AuthContext';
import { Plus, Edit, Trash2, X, AlertTriangle, Loader2 } from 'lucide-react';
import { getUploadUrl } from '../config/urls';

const Categories = () => {
    const [categories, setCategories] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const [formData, setFormData] = useState({ name: '', slug: '', image: '' });
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [error, setError] = useState('');
    const [uploadStatus, setUploadStatus] = useState('idle');
    const { user } = useContext(AuthContext);

    const generateSlug = (name) =>
        name.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-');

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            const { data } = await API.get('/api/categories');
            // Sort latest first and filter level 1
            const processed = data
                .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                .map(cat => ({
                    ...cat,
                    image: cat.image ? getUploadUrl(cat.image) : ''
                }));
            setCategories(processed.filter(cat => cat.level === 1));
        } catch (err) {
            console.error('Failed to fetch categories', err);
        }
    };

    const handleOpenModal = (category = null) => {
        setError('');
        setUploadStatus('idle');
        if (category) {
            setEditingCategory(category);
            setFormData({
                name: category.name,
                slug: category.slug || generateSlug(category.name),
                image: category.image || ''
            });
            if (category.image) setUploadStatus('success');
        } else {
            setEditingCategory(null);
            setFormData({ name: '', slug: '', image: '' });
        }
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingCategory(null);
        setFormData({ name: '', slug: '', image: '' });
        setError('');
        setUploadStatus('idle');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (uploadStatus === 'uploading') {
            setError('Please wait for the upload to finish.');
            return;
        }
        if (uploadStatus === 'failed') {
            setError('Upload failed. Please try uploading again before submitting.');
            return;
        }
        if (!formData.image) {
            setError('Please upload an image before submitting.');
            return;
        }

        try {
            const slug = formData.slug || generateSlug(formData.name);
            const payload = {
                name: formData.name,
                slug,
                image: formData.image
            };

            if (editingCategory) {
                await API.put(`/api/categories/${editingCategory._id}`, payload);
            } else {
                await API.post('/api/categories', { ...payload, level: 1 });
            }
            await fetchCategories();
            handleCloseModal();
        } catch (err) {
            setError(err.response?.data?.message || 'Action failed. Please try again.');
        }
    };

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setError('');
        setUploadStatus('uploading');

        const uploadData = new FormData();
        uploadData.append('image', file);
        try {
            const { data } = await API.post('/api/upload', uploadData);
            setFormData((prev) => ({ ...prev, image: getUploadUrl(data) }));
            setUploadStatus('success');
        } catch (err) {
            setError(err.response?.data?.message || 'Upload failed. Please try again.');
            setUploadStatus('failed');
        }
    };

    const confirmDelete = async () => {
        if (!deleteTarget) return;
        try {
            await API.delete(`/api/categories/${deleteTarget._id}`);
            setDeleteTarget(null);
            await fetchCategories();
        } catch (err) {
            setDeleteTarget(null);
            setError(err.response?.data?.message || 'Delete failed.');
        }
    };

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-serif font-black text-gray-900">Curated Categories</h1>
                    <p className="text-gray-500 text-sm italic">Define the fabrics and classifications of the atelier.</p>
                </div>
                <button
                    onClick={() => handleOpenModal()}
                    className="bg-amber-900 hover:bg-black text-white font-bold px-8 py-3 rounded-2xl flex items-center shadow-lg transition-all active:scale-95"
                >
                    <Plus size={20} className="mr-2" /> New Category
                </button>
            </div>

            {error && !isModalOpen && (
                <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center justify-between shadow-sm">
                    <span className="flex items-center gap-2 font-bold text-sm"><AlertTriangle size={16} /> {error}</span>
                    <button onClick={() => setError('')}><X size={18} /></button>
                </div>
            )}

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-md overflow-y-auto">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg my-auto border border-gray-100 overflow-hidden">
                        <div className="bg-amber-900 px-8 py-6 flex justify-between items-center text-white">
                            <div>
                                <h1 className="text-xl font-serif font-black uppercase tracking-widest leading-none">
                                    {editingCategory ? 'Modify Essence' : 'Manifest Category'}
                                </h1>
                                <p className="text-[10px] text-amber-200/60 mt-1 uppercase tracking-tighter font-bold">Category Configuration Terminal</p>
                            </div>
                            <button onClick={handleCloseModal} className="text-white hover:bg-white/20 rounded-full p-2 transition">
                                <X size={24} />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-8 space-y-6">
                            {error && (
                                <div className="bg-red-50 border border-red-100 text-red-700 px-4 py-3 rounded-xl text-xs font-bold flex items-center gap-2">
                                    <AlertTriangle size={14} /> {error}
                                </div>
                            )}
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-[10px] uppercase font-black tracking-widest text-gray-400 mb-2">Category Nomenclature</label>
                                    <input
                                        required
                                        type="text"
                                        className="w-full px-5 py-4 rounded-xl border border-gray-100 bg-gray-50 focus:bg-white focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 outline-none transition font-medium"
                                        placeholder="e.g. Pure Kanjivaram Silk"
                                        value={formData.name}
                                        onChange={(e) => {
                                            const name = e.target.value;
                                            setFormData({ ...formData, name, slug: generateSlug(name) });
                                        }}
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] uppercase font-black tracking-widest text-gray-400 mb-2">Visual Hallmark (File Upload)</label>
                                    <input
                                        type="file"
                                        className="w-full px-5 py-4 rounded-xl border border-gray-100 bg-gray-50 focus:bg-white focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 outline-none transition font-medium"
                                        onChange={handleImageUpload}
                                    />
                                    {uploadStatus === 'uploading' && (
                                        <div className="flex items-center gap-2 mt-2">
                                            <Loader2 size={14} className="animate-spin text-amber-900" />
                                            <p className="text-[10px] text-gray-500 italic font-bold">Uploading Your Hallmark...</p>
                                        </div>
                                    )}
                                    {formData.image && (
                                        <div className="mt-4 flex items-center gap-4 p-3 bg-gray-50 rounded-2xl border border-gray-100">
                                            <img 
                                                src={formData.image} 
                                                alt="Preview" 
                                                className="h-20 w-20 object-cover rounded-xl border border-gray-200 shadow-sm"
                                                onError={(e) => {
                                                    e.target.onerror = null;
                                                    e.target.src = "https://placehold.co/80x80?text=Error";
                                                }}
                                            />
                                            <div className="text-[10px] font-black uppercase tracking-widest text-green-600">hallmark verified ✓</div>
                                        </div>
                                    )}
                                    <p className="text-[10px] text-gray-400 mt-2 italic font-bold">This image will represent this fabric in the "Shop By Fabric" section.</p>
                                </div>
                                <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                                    <label className="block text-[10px] uppercase font-black tracking-widest text-gray-400 mb-2">Identifier Fragment (Permanent)</label>
                                    <code className="text-xs text-amber-900 font-black tracking-wider block bg-amber-50 px-2 py-1 rounded">/{formData.slug || 'autogenerated-fragment'}</code>
                                </div>
                            </div>
                            <div className="pt-4 flex gap-4">
                                <button
                                    type="button"
                                    onClick={handleCloseModal}
                                    className="flex-1 px-4 py-4 border-2 border-gray-100 rounded-2xl text-gray-400 font-black uppercase tracking-widest text-[10px] hover:bg-gray-50 transition"
                                >
                                    Relinquish
                                </button>
                                <button
                                    type="submit"
                                    disabled={uploadStatus === 'uploading'}
                                    className="flex-[2] px-4 py-4 bg-amber-900 text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-black shadow-xl shadow-amber-900/20 transition-all active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:bg-amber-900"
                                >
                                    {uploadStatus === 'uploading' ? (
                                        <span className="flex items-center justify-center gap-2">
                                            <Loader2 size={16} className="animate-spin" /> Inscribing...
                                        </span>
                                    ) : (editingCategory ? 'Finalize Changes' : 'Manifest Category')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {deleteTarget && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm p-8 text-center border border-gray-100">
                        <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Trash2 size={32} className="text-red-600" />
                        </div>
                        <h3 className="text-xl font-serif font-black text-gray-900 mb-2 uppercase tracking-tight">Purge Category?</h3>
                        <p className="text-sm text-gray-500 mb-8 italic">
                            You are about to dissolve <span className="font-bold text-red-600">"{deleteTarget.name}"</span> from the atelier records.
                        </p>
                        <div className="flex gap-4">
                            <button
                                onClick={() => setDeleteTarget(null)}
                                className="flex-1 py-4 border-2 border-gray-100 rounded-2xl font-black uppercase tracking-widest text-[10px] text-gray-400 hover:bg-gray-50 transition"
                            >
                                Stay Mercy
                            </button>
                            <button
                                onClick={confirmDelete}
                                className="flex-1 py-4 bg-red-600 hover:bg-red-700 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-lg shadow-red-600/20 transition active:scale-95"
                            >
                                Execute
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-100">
                    <thead className="bg-gray-50/50">
                        <tr>
                            <th className="px-8 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest w-16">SL</th>
                            <th className="px-8 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Exhibition</th>
                            <th className="px-8 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Nomenclature</th>
                            <th className="px-8 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Identifier</th>
                            <th className="px-8 py-5 text-right text-[10px] font-black text-gray-400 uppercase tracking-widest">Controls</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-50">
                        {categories.length === 0 ? (
                            <tr>
                                <td colSpan="5" className="px-8 py-20 text-center text-gray-400 font-serif italic text-lg">
                                    The atelier archives are empty. Manifest your first category above.
                                </td>
                            </tr>
                        ) : (
                            categories.map((category, index) => (
                                <tr key={category._id} className="hover:bg-amber-50/20 transition-colors group">
                                    <td className="px-8 py-5 whitespace-nowrap text-[11px] font-black text-gray-400">
                                        {String(index + 1).padStart(2, '0')}
                                    </td>
                                    <td className="px-8 py-5 whitespace-nowrap">
                                        <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-gray-50 bg-gray-50 shadow-inner group-hover:border-amber-200 transition-colors">
                                            {category.image ? (
                                                <img 
                                                    src={category.image} 
                                                    className="w-full h-full object-cover" 
                                                    alt={category.name}
                                                    onError={(e) => {
                                                        e.target.onerror = null; 
                                                        e.target.src = "https://placehold.co/64x64/fcf8f5/452e20?text=NA";
                                                    }}
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-amber-900 bg-amber-50 font-black text-xs uppercase opacity-40">N/A</div>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-8 py-5 whitespace-nowrap">
                                        <span className="font-serif font-black text-gray-900 text-lg group-hover:text-amber-900 transition-colors">{category.name}</span>
                                    </td>
                                    <td className="px-8 py-5 whitespace-nowrap">
                                        <code className="px-3 py-1.5 bg-gray-100/50 border border-gray-100 rounded-lg text-[10px] text-blue-600 font-black tracking-tighter uppercase">/{category.slug}</code>
                                    </td>
                                    <td className="px-8 py-5 whitespace-nowrap text-right space-x-3">
                                        <button
                                            onClick={() => handleOpenModal(category)}
                                            className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gray-50 border border-gray-100 text-gray-400 hover:text-amber-900 hover:bg-amber-50 hover:border-amber-200 transition-all duration-300 shadow-sm"
                                            title="Edit Essence"
                                        >
                                            <Edit size={18} />
                                        </button>
                                        <button
                                            onClick={() => setDeleteTarget(category)}
                                            className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gray-50 border border-gray-100 text-gray-400 hover:text-red-600 hover:bg-red-50 hover:border-red-200 transition-all duration-300 shadow-sm"
                                            title="Purge From Records"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Categories;
