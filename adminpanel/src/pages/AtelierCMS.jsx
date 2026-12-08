import React, { useState, useEffect } from 'react';
import API from '../api';
import { Save, Image as ImageIcon, Plus, Trash2, ArrowRight } from 'lucide-react';
import { getUploadUrl } from '../config/urls';

const AtelierCMS = () => {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        steps: [{ num: '01', title: '', description: '' }],
        image1: '',
        image2: '',
        isActive: true
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const { data } = await API.get('/api/cms/atelier');
            if (data) setFormData(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleImageUpload = async (e, field) => {
        const file = e.target.files[0];
        if (!file) return;
        const fm = new FormData();
        fm.append('image', file);
        try {
            const { data } = await API.post('/api/upload', fm);
            setFormData(prev => ({ ...prev, [field]: getUploadUrl(data) }));
        } catch (err) {
            setError('Upload failed');
        }
    };

    const handleStepChange = (index, field, value) => {
        const newSteps = [...formData.steps];
        newSteps[index][field] = value;
        setFormData({ ...formData, steps: newSteps });
    };

    const addStep = () => {
        setFormData({
            ...formData,
            steps: [...formData.steps, { num: String(formData.steps.length + 1).padStart(2, '0'), title: '', description: '' }]
        });
    };

    const removeStep = (index) => {
        const newSteps = formData.steps.filter((_, i) => i !== index);
        setFormData({ ...formData, steps: newSteps });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSuccess('');
        setError('');
        try {
            await API.post('/api/cms/atelier', formData);
            setSuccess('Atelier cycle updated successfully');
        } catch (err) {
            setError('Update failed');
        }
    };

    if (loading) return <div className="p-8">Loading...</div>;

    return (
        <div className="p-8 max-w-5xl mx-auto">
            <header className="mb-10 flex justify-between items-center">
                <div>
                    <h1 className="text-4xl font-serif font-black text-gray-900 tracking-tighter uppercase italic">The Atelier Cycle CMS</h1>
                    <p className="text-gray-500 mt-2">Manage the craftsmanship story and 60-day cycle visual block.</p>
                </div>
                <button onClick={handleSubmit} className="bg-amber-800 hover:bg-amber-900 text-white px-8 py-3 rounded-2xl flex items-center gap-2 font-bold shadow-xl transition active:scale-95">
                    <Save size={20} /> Publish Story
                </button>
            </header>

            {success && <div className="mb-6 p-4 bg-green-50 text-green-700 rounded-2xl border border-green-100 flex items-center gap-2"><b>Success!</b> {success}</div>}
            {error && <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-2xl border border-red-100 flex items-center gap-2"><b>Error!</b> {error}</div>}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                <form className="space-y-8">
                    <section className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100 space-y-6">
                        <h3 className="text-xs font-black text-amber-900 uppercase tracking-widest border-b pb-4 mb-6">Core Narrative</h3>
                        <div>
                            <label className="block text-xs font-black text-gray-500 uppercase tracking-wider mb-2">Main Title</label>
                            <input className="w-full bg-gray-50 px-6 py-4 rounded-2xl border border-gray-100 focus:ring-2 focus:ring-amber-500 outline-none text-xl font-serif italic" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="e.g. The 60-Day Atelier Cycle" />
                        </div>
                        <div>
                            <label className="block text-xs font-black text-gray-500 uppercase tracking-wider mb-2">Intro Paragraph</label>
                            <textarea rows="4" className="w-full bg-gray-50 px-6 py-4 rounded-2xl border border-gray-100 focus:ring-2 focus:ring-amber-500 outline-none text-sm leading-relaxed" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Tell the legacy story..." />
                        </div>
                    </section>

                    <section className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xs font-black text-amber-900 uppercase tracking-widest">Craftsmanship Steps</h3>
                            <button type="button" onClick={addStep} className="text-amber-800 hover:text-amber-900 flex items-center gap-1 text-xs font-black uppercase"><Plus size={14} /> Add Step</button>
                        </div>
                        <div className="space-y-6">
                            {formData.steps.map((step, idx) => (
                                <div key={idx} className="p-6 bg-gray-50 rounded-3xl relative group">
                                    <button type="button" onClick={() => removeStep(idx)} className="absolute top-4 right-4 text-red-300 hover:text-red-500 transition opacity-0 group-hover:opacity-100"><Trash2 size={16} /></button>
                                    <div className="grid grid-cols-4 gap-4">
                                        <div className="col-span-1">
                                            <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">Step #</label>
                                            <input className="w-full bg-white px-3 py-2 rounded-lg border border-gray-100 text-amber-900 font-serif" value={step.num} onChange={e => handleStepChange(idx, 'num', e.target.value)} />
                                        </div>
                                        <div className="col-span-3">
                                            <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">Step Title</label>
                                            <input className="w-full bg-white px-3 py-2 rounded-lg border border-gray-100 font-bold" value={step.title} onChange={e => handleStepChange(idx, 'title', e.target.value)} />
                                        </div>
                                        <div className="col-span-4">
                                            <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">Short Detail</label>
                                            <textarea rows="2" className="w-full bg-white px-3 py-2 rounded-lg border border-gray-100 text-xs" value={step.description} onChange={e => handleStepChange(idx, 'description', e.target.value)} />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                </form>

                <div className="space-y-8">
                    <section className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100">
                        <h3 className="text-xs font-black text-amber-900 uppercase tracking-widest border-b pb-4 mb-6">Visual Assets</h3>
                        <div className="space-y-6">
                            <div>
                                <label className="block text-xs font-black text-gray-500 uppercase tracking-wider mb-2">Grid Image 1 (Small Top)</label>
                                <div className="flex items-center gap-4">
                                    <div className="w-20 h-20 rounded-2xl bg-gray-100 overflow-hidden flex items-center justify-center border-2 border-dashed border-gray-200">
                                        {formData.image1 ? <img src={formData.image1} className="w-full h-full object-cover" /> : <ImageIcon size={24} className="text-gray-300" />}
                                    </div>
                                    <input type="file" className="text-xs" onChange={e => handleImageUpload(e, 'image1')} />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-black text-gray-500 uppercase tracking-wider mb-2">Grid Image 2 (Large Right)</label>
                                <div className="flex items-center gap-4">
                                    <div className="w-20 h-20 rounded-2xl bg-gray-100 overflow-hidden flex items-center justify-center border-2 border-dashed border-gray-200">
                                        {formData.image2 ? <img src={formData.image2} className="w-full h-full object-cover" /> : <ImageIcon size={24} className="text-gray-300" />}
                                    </div>
                                    <input type="file" className="text-xs" onChange={e => handleImageUpload(e, 'image2')} />
                                </div>
                            </div>
                        </div>
                    </section>

                    <div className="bg-[#2D241E] p-8 rounded-[3rem] text-white space-y-4">
                        <div className="flex items-center gap-2 text-[#DBB37C] text-[10px] uppercase font-black tracking-widest">
                            <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                            Live Structure Preview
                        </div>
                        <h2 className="text-3xl font-serif text-[#DBB37C] italic leading-tight">{formData.title || 'Atelier Cycle Title'}</h2>
                        <p className="text-white/40 text-[10px] uppercase font-bold tracking-widest line-clamp-2">{formData.description || 'Description paragraph...'}</p>
                        <hr className="opacity-10" />
                        <div className="space-y-4">
                            {formData.steps.slice(0, 3).map((s, i) => (
                                <div key={i} className="flex gap-4">
                                    <span className="text-amber-500/30 font-serif text-xl">{s.num}</span>
                                    <div>
                                        <h5 className="text-xs font-bold uppercase">{s.title || 'Step Name'}</h5>
                                        <p className="text-[8px] text-white/30 uppercase tracking-wider line-clamp-1">{s.description || 'Step detail...'}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AtelierCMS;
