import React, { useState, useEffect } from 'react';
import API from '../api';
import { Plus, Edit, Trash2, X, AlertTriangle, Blocks } from 'lucide-react';

const emptyForm = () => ({ name: '', values: '' });

const Attributes = () => {
    const [attrs, setAttrs] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [formData, setFormData] = useState(emptyForm());
    const [localColorName, setLocalColorName] = useState('');
    const [localColorValue, setLocalColorValue] = useState('#000000');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => { fetchAll(); }, []);
    const fetchAll = async () => { setLoading(true); try { const { data } = await API.get('/api/attributes'); setAttrs(data); } catch { setError('Failed to load attributes'); } finally { setLoading(false); } };

    const openModal = (item = null) => { setError(''); setEditingItem(item); setFormData(item ? { name: item.name, values: item.values.join(', ') } : emptyForm()); setIsModalOpen(true); };
    const closeModal = () => { setIsModalOpen(false); setEditingItem(null); setError(''); };

    const handleSubmit = async (e) => {
        e.preventDefault(); setError('');
        const payload = { name: formData.name, values: formData.values.split(',').map(v => v.trim()).filter(Boolean) };
        try { if (editingItem) { await API.put(`/api/attributes/${editingItem._id}`, payload); } else { await API.post('/api/attributes', payload); } await fetchAll(); closeModal(); }
        catch (err) { setError(err.response?.data?.message || 'Failed to save. Name must be unique.'); }
    };
    const confirmDelete = async () => { try { await API.delete(`/api/attributes/${deleteTarget._id}`); setDeleteTarget(null); await fetchAll(); } catch { setError('Delete failed'); } };

    const isColorAttribute = (name) => {
        const n = name?.toLowerCase() || '';
        return n.includes('color') || n.includes('colour');
    };

    const COLOR_HEX_MAP = {
        'emeraldgreen': '#50c878',
        'midnightblue': '#191970',
        'mustard': '#e1ad01',
        'mustardyellow': '#e1ad01',
        'peach': '#ffcba4',
        'olivegreen': '#808000',
        'royalblue': '#4169e1',
        'rust': '#b7410e',
        'rustorange': '#b7410e',
        'magenta': '#ff00ff',
        'gold': '#ffd700',
        'silver': '#c0c0c0',
        'beige': '#f5f5dc',
        'cream': '#fffdd0',
        'wine': '#722f37',
        'navyblue': '#000080',
        'deepmaroon': '#800000',
        'marron': '#800000',
        'crimson': '#dc143c',
        'cherrypink': '#ffb7c5',
        'skyblue': '#87ceeb'
    };

    const COL_NAME_MAP = {
        '#924949': 'Rustic Rose',
        '#9b4646': 'Vintage Red',
        '#8d8181': 'Dusty Slate',
        '#683b3b': 'Cocoa Brown',
        '#504949': 'Charcoal Brown'
    };

    const getFriendlyName = (val) => {
        if (!val) return val;
        // Handle 'Name (#Hex)' format
        if (val.includes('(#')) return val.split('(#')[0].trim();
        if (val.startsWith('#')) return COL_NAME_MAP[val.toLowerCase()] || val;
        return val;
    };

    const ColorPill = ({ name }) => {
        // Extract hex if available in "Name (#hex)" format
        const hexMatch = name.match(/#[a-fA-F0-9]{3,6}/);
        const bgColor = hexMatch ? hexMatch[0] : (COLOR_HEX_MAP[name.replace(/\s+/g, '').toLowerCase()] || name.toLowerCase());
        
        return (
            <div className="flex items-center gap-1.5 bg-white border border-gray-100 shadow-sm px-2.5 py-1.5 rounded-full hover:border-amber-900/10 transition-colors">
                <div 
                    className="w-3.5 h-3.5 rounded-full border border-gray-100 shadow-sm transition-transform hover:scale-110" 
                    style={{ backgroundColor: bgColor }}
                />
                <span className="text-[10px] font-black text-gray-700 uppercase tracking-tight">{getFriendlyName(name)}</span>
            </div>
        );
    };

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-10">
                <div>
                    <h1 className="text-2xl font-serif text-gray-900 flex items-center gap-3">
                        <Blocks className="text-amber-900" size={28} /> Product Attributes
                    </h1>
                    <p className="text-[10px] uppercase font-bold tracking-[0.2em] text-gray-400 mt-2">Scale and variants manager</p>
                </div>
                <button onClick={() => openModal()} className="bg-amber-900 text-white px-6 py-3 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl hover:bg-black transition-all flex items-center gap-2">
                    <Plus size={16} /> Add Attribute
                </button>
            </div>

            {error && !isModalOpen && <div className="mb-6 bg-red-50 text-red-700 p-4 rounded-2xl border border-red-100 font-bold text-sm flex items-center gap-2"><AlertTriangle size={16} />{error}</div>}

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-[2rem] w-full max-w-lg overflow-hidden shadow-2xl border border-white/20 flex flex-col max-h-[90vh]">
                        {/* Fixed Header */}
                        <div className="bg-[#fafafa] px-8 py-6 flex justify-between items-center border-b border-gray-100 flex-shrink-0">
                            <div>
                                <h2 className="text-lg font-serif text-gray-900">{editingItem ? 'Edit' : 'Create'} Attribute</h2>
                                <p className="text-[9px] uppercase font-black tracking-widest text-gray-400">Defining product dimensions</p>
                            </div>
                            <button onClick={closeModal} className="w-8 h-8 rounded-full bg-white border border-gray-100 flex items-center justify-center text-gray-400 hover:text-red-500 transition-colors shadow-sm"><X size={16} /></button>
                        </div>

                        {/* Scrollable Body */}
                        <div className="p-8 overflow-y-auto custom-scrollbar flex-1">
                            <form id="attribute-form" onSubmit={handleSubmit} className="space-y-6">
                                {error && <div className="text-red-600 text-xs font-bold mb-4 uppercase tracking-widest leading-relaxed">⚠ {error}</div>}
                                
                                <div>
                                    <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">Attribute Category Name</label>
                                    <input 
                                        required 
                                        disabled={!!editingItem}
                                        className={`w-full p-4 border-2 rounded-2xl outline-none transition-all font-bold text-sm ${
                                            editingItem ? 'bg-gray-100 cursor-not-allowed border-gray-100 text-gray-500' : 'bg-gray-50 border-gray-50 focus:border-amber-900/10 focus:bg-white'
                                        }`} 
                                        placeholder="e.g. Color, Fabric, Length..."
                                        value={formData.name} 
                                        onChange={e => setFormData({ ...formData, name: e.target.value })} 
                                    />
                                </div>
                                
                                <div>
                                    <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">Defining Values (Comma Separated)</label>
                                    <textarea 
                                        required 
                                        rows="4" 
                                        className="w-full p-4 bg-gray-50 border-2 border-gray-50 rounded-2xl focus:border-amber-900/10 focus:bg-white outline-none transition-all font-bold text-sm leading-relaxed" 
                                        placeholder="Red, Blue, Green..." 
                                        value={formData.values} 
                                        onChange={e => setFormData({ ...formData, values: e.target.value })} 
                                    />
                                </div>

                                {isColorAttribute(formData.name) && (
                                    <div className="flex flex-col gap-4 p-4 bg-gray-50 rounded-2xl border border-gray-100 shadow-sm">
                                        <p className="text-[10px] font-black uppercase tracking-widest text-amber-900/60">Color Setup Wizard</p>
                                        <div className="flex items-center gap-3">
                                            <div className="flex-1">
                                                <input 
                                                    className="w-full p-2.5 bg-white border border-gray-200 rounded-xl outline-none focus:border-amber-900/20 text-xs font-bold"
                                                    placeholder="Color Name (e.g. Silk Red)"
                                                    value={localColorName}
                                                    onChange={e => setLocalColorName(e.target.value)}
                                                />
                                            </div>
                                            <div className="shrink-0 relative group">
                                                <div 
                                                    className="w-10 h-10 rounded-xl border-2 border-white shadow-sm" 
                                                    style={{ backgroundColor: localColorValue }} 
                                                />
                                                <input 
                                                    type="color" 
                                                    value={localColorValue}
                                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                                    onChange={(e) => setLocalColorValue(e.target.value)}
                                                />
                                            </div>
                                            <button 
                                                type="button"
                                                onClick={() => {
                                                    const namePart = localColorName.trim();
                                                    const formatted = namePart ? `${namePart} (${localColorValue})` : localColorValue;
                                                    const currentValues = formData.values.trim();
                                                    const updated = currentValues ? `${currentValues}, ${formatted}` : formatted;
                                                    setFormData({ ...formData, values: updated });
                                                    setLocalColorName(''); // Clear name after add
                                                }}
                                                className="bg-black text-white px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-sm"
                                            >
                                                Add
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {isColorAttribute(formData.name) && formData.values && (
                                    <div className="p-5 bg-amber-50/30 rounded-2xl border border-amber-900/5">
                                        <label className="text-[9px] font-black uppercase tracking-widest text-amber-900/40 block mb-3">Live Color Swatch Preview</label>
                                        <div className="flex flex-wrap gap-2 max-h-[300px] overflow-y-auto pr-2">
                                            {formData.values.split(',').map(v => v.trim()).filter(Boolean).map((v, i) => (
                                                <ColorPill key={i} name={v} />
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </form>
                        </div>

                        {/* Fixed Footer */}
                        <div className="p-8 bg-gray-50/50 border-t border-gray-100 flex gap-4 flex-shrink-0">
                            <button type="button" onClick={closeModal} className="flex-1 py-4 bg-gray-100 rounded-2xl font-black uppercase tracking-widest text-[10px] text-gray-500 hover:bg-gray-200 transition-all">Cancel</button>
                            <button form="attribute-form" type="submit" className="flex-1 py-4 bg-amber-900 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-lg hover:shadow-xl transition-all">Save Changes</button>
                        </div>
                    </div>
                </div>
            )}

            <div className="bg-white border border-gray-100 rounded-[2rem] overflow-hidden shadow-sm">
                <table className="w-full text-left">
                    <thead className="bg-[#fafafa] border-b border-gray-50">
                        <tr>
                            <th className="p-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] w-1/3">Attribute Class</th>
                            <th className="p-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Inventory Options</th>
                            <th className="p-6 text-right text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Manager</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {loading ? (
                            <tr><td colSpan="3" className="p-20 text-center text-gray-400 font-serif italic text-sm">Synchronizing attributes...</td></tr>
                        ) : attrs.length === 0 ? (
                            <tr><td colSpan="3" className="p-20 text-center text-gray-400 font-serif italic text-sm px-6">No attributes established yet.</td></tr>
                        ) : attrs.map(a => (
                            <tr key={a._id} className="hover:bg-gray-50/50 transition-colors group">
                                <td className="p-6">
                                    <div className="font-serif text-lg text-gray-900">{a.name}</div>
                                    <div className="text-[9px] font-black text-gray-300 uppercase tracking-widest mt-0.5">{a.values.length} Entries</div>
                                </td>
                                <td className="p-6">
                                    <div className="flex flex-wrap gap-2">
                                        {a.values.map(v => (
                                            isColorAttribute(a.name) ? (
                                                <ColorPill key={v} name={v} />
                                            ) : (
                                                <span key={v} className="bg-gray-50 border border-gray-100 text-gray-600 text-[10px] font-bold uppercase tracking-tight px-3 py-1.5 rounded-full shadow-sm group-hover:bg-white transition-all">
                                                    {v}
                                                </span>
                                            )
                                        ))}
                                    </div>
                                </td>
                                <td className="p-6">
                                    <div className="flex justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button onClick={() => openModal(a)} className="w-10 h-10 rounded-xl bg-amber-50 text-amber-900 flex items-center justify-center hover:bg-amber-900 hover:text-white transition-all shadow-sm"><Edit size={16} /></button>
                                        <button onClick={() => setDeleteTarget(a)} className="w-10 h-10 rounded-xl bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-500 hover:text-white transition-all shadow-sm"><Trash2 size={16} /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {deleteTarget && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm p-4 flex items-center justify-center z-50 animate-in fade-in zoom-in duration-300">
                    <div className="bg-white rounded-[2rem] p-10 w-full max-w-md text-center shadow-2xl">
                        <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
                            <AlertTriangle size={40} className="text-red-500" />
                        </div>
                        <h3 className="font-serif text-2xl text-gray-900 mb-3">Terminate Attribute?</h3>
                        <p className="text-gray-500 text-sm mb-10 leading-relaxed px-4">
                            You are about to remove <span className="font-bold text-gray-900">"{deleteTarget.name}"</span>. This will detach it from future cataloging options. Existing items will remain unaffected.
                        </p>
                        <div className="flex gap-4">
                            <button onClick={() => setDeleteTarget(null)} className="flex-1 py-4 border-2 border-gray-100 rounded-2xl font-black uppercase tracking-widest text-[10px] text-gray-400 hover:bg-gray-50 transition-all">Abort</button>
                            <button onClick={confirmDelete} className="flex-1 py-4 bg-red-600 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-lg hover:bg-red-700 transition-all">Confirm Delete</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
export default Attributes;
