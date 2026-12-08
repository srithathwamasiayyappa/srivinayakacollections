import React, { useState, useEffect } from 'react';
import API from '../api';
import { Save, Percent, Globe } from 'lucide-react';

const TaxSettings = () => {
    const [config, setConfig] = useState({
        enabled: false,
        rate: 18,
        label: 'GST'
    });
    const [loading, setLoading] = useState(true);
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            const { data } = await API.get('/api/settings/tax_config');
            if (data && data.value) {
                setConfig({ enabled: !!data.value.enabled, rate: Number(data.value.rate) || 0, label: data.value.label || 'GST' });
            }
        } catch (error) {
            console.log('Using default tax config');
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        try {
            await API.put('/api/settings/tax_config', { value: config });
            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
        } catch (error) {
            alert('Failed to save settings');
        }
    };

    if (loading) return <div className="p-6 font-serif">Loading Tax Configuration...</div>;

    return (
        <div className="p-8 max-w-5xl">
            <div className="flex items-center gap-4 mb-10">
                <div className="p-4 bg-amber-900 text-white rounded-2xl shadow-xl shadow-amber-900/20">
                    <Percent size={32} />
                </div>
                <div>
                    <h1 className="text-4xl font-serif font-black text-gray-900 tracking-tight">Tax Management</h1>
                    <p className="text-gray-500 font-medium">Configure tax applied to orders on website and mobile app.</p>
                </div>
            </div>

            <form onSubmit={handleSave} className="space-y-8">
                <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="bg-gray-50 px-8 py-4 border-b border-gray-100 flex items-center gap-2">
                        <Globe size={18} className="text-amber-900" />
                        <h3 className="text-sm font-black uppercase tracking-widest text-gray-700">Tax Settings</h3>
                    </div>
                    <div className="p-8 space-y-6">
                        <div className="flex items-center gap-4">
                            <label className="text-sm font-bold text-gray-700">Enable tax on orders</label>
                            <button
                                type="button"
                                onClick={() => setConfig({ ...config, enabled: !config.enabled })}
                                className={`relative w-12 h-6 rounded-full transition ${config.enabled ? 'bg-amber-600' : 'bg-gray-200'}`}
                            >
                                <span className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition left-1 ${config.enabled ? 'translate-x-6' : 'translate-x-0'}`} />
                            </button>
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Tax Label (e.g. GST)</label>
                            <input
                                className="w-full max-w-xs bg-gray-50 border border-gray-100 focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 p-4 rounded-xl transition"
                                value={config.label}
                                onChange={(e) => setConfig({ ...config, label: e.target.value })}
                                placeholder="GST"
                            />
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Tax Rate (%)</label>
                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                className="w-full max-w-xs bg-gray-50 border border-gray-100 focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 p-4 rounded-xl transition"
                                value={config.rate}
                                onChange={(e) => setConfig({ ...config, rate: parseFloat(e.target.value) || 0 })}
                                placeholder="18"
                            />
                        </div>
                    </div>
                </div>

                <div className="flex justify-end pt-4">
                    <button
                        type="submit"
                        className="bg-amber-900 hover:bg-black text-white font-black uppercase tracking-widest text-xs py-5 px-12 rounded-2xl flex items-center gap-3 transition-all active:scale-95 shadow-xl shadow-amber-900/30"
                    >
                        <Save size={16} /> {saved ? 'Saved!' : 'Save Tax Settings'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default TaxSettings;
