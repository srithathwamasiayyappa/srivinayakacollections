import React, { useState, useEffect } from 'react';
import API from '../api';
import { Star, Trash2, X, AlertTriangle, Search } from 'lucide-react';

const Reviews = () => {
    const [reviews, setReviews] = useState([]);
    const [filtered, setFiltered] = useState([]);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [ratingFilter, setRatingFilter] = useState(0);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => { fetchAll(); }, []);

    const fetchAll = async () => {
        setLoading(true);
        try {
            // Aggregate all reviews from all products
            const { data: products } = await API.get('/api/products');
            const allReviews = [];
            products.products?.forEach(p => {
                (p.reviews || []).forEach(r => allReviews.push({ ...r, productId: p._id, productName: p.name }));
            });
            setReviews(allReviews);
            setFiltered(allReviews);
        } catch { setError('Failed to load reviews'); }
        finally { setLoading(false); }
    };

    useEffect(() => {
        let res = reviews;
        if (ratingFilter > 0) res = res.filter(r => r.rating === ratingFilter);
        if (searchTerm) res = res.filter(r => r.name?.toLowerCase().includes(searchTerm.toLowerCase()) || r.productName?.toLowerCase().includes(searchTerm.toLowerCase()));
        setFiltered(res);
    }, [ratingFilter, searchTerm, reviews]);

    const deleteReview = async () => {
        try {
            await API.delete(`/api/products/${deleteTarget.productId}/reviews/${deleteTarget._id}`);
            setDeleteTarget(null);
            await fetchAll();
        } catch (err) { setError(err.response?.data?.message || 'Delete failed'); setDeleteTarget(null); }
    };

    const StarRating = ({ value }) => (
        <div className="flex gap-0.5">
            {[1, 2, 3, 4, 5].map(i => <Star key={i} size={14} className={i <= value ? 'text-amber-500 fill-amber-500' : 'text-gray-300'} />)}
        </div>
    );

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Product Reviews</h1>
                    <p className="text-sm text-gray-500 mt-1">{reviews.length} total reviews across all products</p>
                </div>
            </div>

            {error && <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex justify-between"><span className="flex items-center gap-2"><AlertTriangle size={16} />{error}</span><button onClick={() => setError('')}><X size={16} /></button></div>}

            {/* Filters */}
            <div className="flex gap-3 mb-4 flex-wrap">
                <div className="relative flex-1 min-w-48">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input className="w-full pl-9 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 outline-none" placeholder="Search by customer or product…" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                </div>
                <div className="flex gap-2">
                    {[0, 1, 2, 3, 4, 5].map(r => (
                        <button key={r} onClick={() => setRatingFilter(r)} className={`px-3 py-2 rounded-lg text-sm font-bold transition border ${ratingFilter === r ? 'bg-amber-600 text-white border-amber-600' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'}`}>
                            {r === 0 ? 'All' : `${'★'.repeat(r)}`}
                        </button>
                    ))}
                </div>
            </div>

            {deleteTarget && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6 text-center">
                        <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4"><Trash2 size={28} className="text-red-600" /></div>
                        <h3 className="text-lg font-bold mb-2">Delete Review?</h3>
                        <p className="text-sm text-gray-500 mb-6">This review by <span className="font-semibold">{deleteTarget.name}</span> will be permanently removed.</p>
                        <div className="flex gap-3">
                            <button onClick={() => setDeleteTarget(null)} className="flex-1 py-2.5 border border-gray-300 rounded-lg font-medium">Cancel</button>
                            <button onClick={deleteReview} className="flex-1 py-2.5 bg-red-600 text-white rounded-lg font-bold">Yes, Delete</button>
                        </div>
                    </div>
                </div>
            )}

            <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-200">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            {['Product', 'Customer', 'Rating', 'Comment', 'Date', 'Action'].map(h => <th key={h} className="px-5 py-4 text-left text-xs font-bold text-gray-500 uppercase">{h}</th>)}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {loading ? <tr><td colSpan="6" className="py-12 text-center text-gray-400">Loading…</td></tr>
                            : filtered.length === 0 ? <tr><td colSpan="6" className="py-12 text-center text-gray-400 italic">No reviews found.</td></tr>
                                : filtered.map((r, i) => (
                                    <tr key={`${r.productId}-${i}`} className="hover:bg-amber-50/30">
                                        <td className="px-5 py-4 text-sm font-semibold text-gray-800 max-w-40 truncate">{r.productName}</td>
                                        <td className="px-5 py-4 text-sm text-gray-700">{r.name}</td>
                                        <td className="px-5 py-4"><StarRating value={r.rating} /></td>
                                        <td className="px-5 py-4 text-sm text-gray-500 max-w-60 truncate">{r.comment}</td>
                                        <td className="px-5 py-4 text-xs text-gray-400">{r.createdAt ? new Date(r.createdAt).toLocaleDateString('en-IN') : '—'}</td>
                                        <td className="px-5 py-4">
                                            <button onClick={() => setDeleteTarget(r)} className="text-red-500 bg-red-50 hover:bg-red-100 p-2 rounded-lg"><Trash2 size={15} /></button>
                                        </td>
                                    </tr>
                                ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};
export default Reviews;
