import React, { useState, useEffect } from 'react';
import API from '../api';
import { Plus, Edit, Trash2, X, AlertTriangle, FileText, Globe } from 'lucide-react';
import { getUploadUrl } from '../config/urls';

const emptyForm = () => ({ title: '', content: '', thumbnail: '', author: 'Admin', tags: '', isDraft: false });

const Blogs = () => {
    const [blogs, setBlogs] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [formData, setFormData] = useState(emptyForm());
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => { fetchAll(); }, []);
    const fetchAll = async () => { setLoading(true); try { const { data } = await API.get('/api/blogs'); setBlogs(data); } catch { setError('Failed to load blogs'); } finally { setLoading(false); } };

    const openModal = (item = null) => { setError(''); setEditingItem(item); setFormData(item ? { title: item.title, content: item.content, thumbnail: item.thumbnail, author: item.author, tags: item.tags.join(', '), isDraft: item.isDraft } : emptyForm()); setIsModalOpen(true); };
    const closeModal = () => { setIsModalOpen(false); setEditingItem(null); setError(''); };

    const handleSubmit = async (e) => {
        e.preventDefault(); setError('');
        const payload = { ...formData, tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean), slug: editingItem ? editingItem.slug : formData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') };
        try { if (editingItem) { await API.put(`/api/blogs/${editingItem._id}`, payload); } else { await API.post('/api/blogs', payload); } await fetchAll(); closeModal(); }
        catch (err) { setError(err.response?.data?.message || 'Save failed. Ensure title is unique for valid slug.'); }
    };

    const confirmDelete = async () => { try { await API.delete(`/api/blogs/${deleteTarget._id}`); setDeleteTarget(null); await fetchAll(); } catch { setError('Delete failed'); } };

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <div><h1 className="text-3xl font-bold text-gray-900">Blogs / News</h1><p className="text-sm text-gray-500 mt-1">Manage articles and posts</p></div>
                <button onClick={() => openModal()} className="bg-amber-600 hover:bg-amber-700 text-white px-6 py-2.5 rounded-lg flex items-center gap-2 shadow"><Plus size={18} /> Write Post</button>
            </div>

            {error && !isModalOpen && <div className="mb-4 bg-red-50 text-red-700 px-4 py-3 rounded-lg flex justify-between"><span><AlertTriangle size={16} className="inline mr-2" />{error}</span><button onClick={() => setError('')}><X size={16} /></button></div>}

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col">
                        <div className="bg-amber-600 px-6 py-4 flex justify-between items-center shrink-0">
                            <h2 className="text-xl font-bold text-white">{editingItem ? 'Edit Post' : 'New Post'}</h2><button onClick={closeModal} className="text-white hover:bg-white/20 rounded-full p-1"><X size={22} /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
                            {error && <div className="text-red-700 text-sm mb-2">{error}</div>}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="col-span-2"><label className="block text-sm font-semibold mb-1">Title *</label><input required className="w-full px-4 py-2 border rounded focus:ring-2 focus:ring-amber-500" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} /></div>
                                <div className="col-span-2"><label className="block text-sm font-semibold mb-1">Content *</label><textarea required rows={8} className="w-full px-4 py-2 border rounded focus:ring-2 focus:ring-amber-500 font-mono text-sm" placeholder="Markdown or HTML content..." value={formData.content} onChange={e => setFormData({ ...formData, content: e.target.value })} /></div>
                                <div><label className="block text-sm font-semibold mb-1">Image Upload</label><input type="file" accept="image/*" className="w-full px-4 py-1 border rounded file:mr-4 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-amber-50 file:text-amber-700 hover:file:bg-amber-100" onChange={async e => { const file = e.target.files[0]; if (!file) return; const fm = new FormData(); fm.append('image', file); try { const { data } = await API.post('/api/upload', fm); setFormData({ ...formData, thumbnail: getUploadUrl(data) }); } catch { setError('Upload failed'); } }} />{formData.thumbnail && <img src={formData.thumbnail} alt="preview" className="h-10 mt-1 object-cover rounded" />}</div>
                                <div><label className="block text-sm font-semibold mb-1">Author</label><input className="w-full px-4 py-2 border rounded" value={formData.author} onChange={e => setFormData({ ...formData, author: e.target.value })} /></div>
                                <div><label className="block text-sm font-semibold mb-1">Tags (comma separated)</label><input className="w-full px-4 py-2 border rounded" placeholder="sarees, festive, silk" value={formData.tags} onChange={e => setFormData({ ...formData, tags: e.target.value })} /></div>
                                <div className="flex items-center pt-6"><label className="flex items-center gap-2 font-semibold cursor-pointer"><input type="checkbox" className="w-5 h-5 accent-amber-600" checked={formData.isDraft} onChange={e => setFormData({ ...formData, isDraft: e.target.checked })} /> Save as Draft</label></div>
                            </div>
                            <div className="flex gap-3 pt-4"><button type="button" onClick={closeModal} className="flex-1 py-3 border rounded font-medium text-gray-700">Cancel</button><button type="submit" className="flex-1 py-3 bg-amber-600 text-white rounded font-bold">{editingItem ? 'Update Post' : 'Publish Post'}</button></div>
                        </form>
                    </div>
                </div>
            )}

            {deleteTarget && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl shadow-xl max-w-sm p-6 text-center"><h3 className="text-lg font-bold">Delete Post?</h3><p className="my-4 text-gray-600">Delete "{deleteTarget.title}"?</p>
                        <div className="flex gap-3"><button onClick={() => setDeleteTarget(null)} className="flex-1 py-2 border rounded">Cancel</button><button onClick={confirmDelete} className="flex-1 py-2 bg-red-600 text-white rounded">Delete</button></div>
                    </div>
                </div>
            )}

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {loading ? <p className="col-span-3 text-center py-10">Loading...</p> : blogs.map(b => (
                    <div key={b._id} className="bg-white border rounded-xl overflow-hidden shadow-sm flex flex-col">
                        {b.thumbnail ? <img src={b.thumbnail} alt="" className="h-48 w-full object-cover" onError={e => e.target.style.display = 'none'} /> : <div className="h-24 bg-gray-100 flex items-center justify-center"><FileText className="text-gray-300" size={32} /></div>}
                        <div className="p-5 flex-1 flex flex-col">
                            <div className="flex justify-between items-start mb-2">
                                <span className={`text-xs font-bold px-2 py-1 rounded ${b.isDraft ? 'bg-gray-100 text-gray-600' : 'bg-green-100 text-green-700'}`}>{b.isDraft ? 'Draft' : 'Published'}</span>
                                <span className="text-xs text-gray-400">{new Date(b.publishedAt).toLocaleDateString()}</span>
                            </div>
                            <h3 className="font-bold text-lg mb-2 line-clamp-2">{b.title}</h3>
                            <p className="text-sm text-gray-500 mb-4 line-clamp-3">{b.content.replace(/<[^>]+>/g, '')}</p>
                            <div className="mt-auto pt-4 border-t flex justify-between items-center text-sm">
                                <span className="text-gray-500">{b.author}</span>
                                <div className="flex gap-3">
                                    <button onClick={() => openModal(b)} className="text-amber-600 font-bold hover:underline">Edit</button>
                                    <button onClick={() => setDeleteTarget(b)} className="text-red-600 font-bold hover:underline">Delete</button>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
export default Blogs;
