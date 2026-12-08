import React, { useState, useEffect } from 'react';
import API from '../api';
import { Save, CreditCard, ShieldCheck, Key, Globe } from 'lucide-react';

const PaymentSettings = () => {
    const [config, setConfig] = useState({
        key: '2PBP7IABZ2',
        salt: 'DAH88E3UWQ',
        env: 'test'
    });
    const [loading, setLoading] = useState(true);
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            const { data } = await API.get('/api/settings/easebuzz_config');
            if (data && data.value) {
                setConfig(data.value);
            }
        } catch (error) {
            console.log('Using default Easebuzz config');
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        try {
            await API.put('/api/settings/easebuzz_config', { value: config });
            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
        } catch (error) {
            alert('Failed to save settings');
        }
    };

    if (loading) return <div className="p-6 font-serif">Loading Payment Configuration...</div>;

    return (
        <div className="p-8 max-w-5xl">
            <div className="flex items-center gap-4 mb-10">
                <div className="p-4 bg-amber-900 text-white rounded-2xl shadow-xl shadow-amber-900/20">
                    <CreditCard size={32} />
                </div>
                <div>
                    <h1 className="text-4xl font-serif font-black text-gray-900 tracking-tight">Payment Gateway</h1>
                    <p className="text-gray-500 font-medium">Configure your Easebuzz Merchant credentials and environment.</p>
                </div>
            </div>

            <form onSubmit={handleSave} className="space-y-8">
                <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="bg-gray-50 px-8 py-4 border-b border-gray-100 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Globe size={18} className="text-amber-900" />
                            <h3 className="text-sm font-black uppercase tracking-widest text-gray-700">Gateway Environment</h3>
                        </div>
                        <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${config.env === 'prod' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                            {config.env === 'prod' ? 'Live Production' : 'Sandbox / Test'}
                        </div>
                    </div>
                    <div className="p-8">
                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">Select Mode</label>
                        <div className="flex gap-4">
                            <button
                                type="button"
                                onClick={() => setConfig({ ...config, env: 'test' })}
                                className={`flex-1 p-6 rounded-2xl border-2 transition-all flex flex-col items-center gap-3 ${config.env === 'test' ? 'border-amber-600 bg-amber-50/50' : 'border-gray-100 hover:border-gray-200'}`}
                            >
                                <div className={`w-4 h-4 rounded-full border-2 ${config.env === 'test' ? 'border-amber-600 bg-amber-600 shadow-[0_0_0_4px_rgba(217,164,65,0.2)]' : 'border-gray-300'}`} />
                                <span className={`text-sm font-bold uppercase tracking-widest ${config.env === 'test' ? 'text-amber-900' : 'text-gray-400'}`}>Test Mode</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setConfig({ ...config, env: 'prod' })}
                                className={`flex-1 p-6 rounded-2xl border-2 transition-all flex flex-col items-center gap-3 ${config.env === 'prod' ? 'border-amber-600 bg-amber-50/50' : 'border-gray-100 hover:border-gray-200'}`}
                            >
                                <div className={`w-4 h-4 rounded-full border-2 ${config.env === 'prod' ? 'border-amber-600 bg-amber-600 shadow-[0_0_0_4px_rgba(217,164,65,0.2)]' : 'border-gray-300'}`} />
                                <span className={`text-sm font-bold uppercase tracking-widest ${config.env === 'prod' ? 'text-amber-900' : 'text-gray-400'}`}>Production</span>
                            </button>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="bg-gray-50 px-8 py-4 border-b border-gray-100 flex items-center gap-2">
                        <Key size={18} className="text-amber-900" />
                        <h3 className="text-sm font-black uppercase tracking-widest text-gray-700">API Credentials</h3>
                    </div>
                    <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 text-red-500">Merchant Key *</label>
                            <input
                                className="w-full bg-gray-50 border border-gray-100 focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 p-4 rounded-xl transition font-mono text-sm"
                                value={config.key}
                                onChange={(e) => setConfig({ ...config, key: e.target.value })}
                                placeholder="Enter Merchant Key"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 text-red-500">Merchant Salt *</label>
                            <input
                                className="w-full bg-gray-50 border border-gray-100 focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 p-4 rounded-xl transition font-mono text-sm"
                                type="password"
                                value={config.salt}
                                onChange={(e) => setConfig({ ...config, salt: e.target.value })}
                                placeholder="Enter Salt Key"
                                required
                            />
                        </div>
                    </div>
                </div>

                <div className="bg-amber-50 rounded-2xl p-6 border border-amber-100 flex items-start gap-4">
                    <div className="p-2 bg-white rounded-lg text-amber-900">
                        <ShieldCheck size={20} />
                    </div>
                    <div>
                        <h4 className="text-xs font-black uppercase tracking-widest text-amber-900 mb-1">Security Note</h4>
                        <p className="text-xs text-amber-800 leading-relaxed font-medium">These keys are encrypted and stored securely in your private cloud. Never share your Merchant Salt with anyone, including Sri Vinayaka support staff.</p>
                    </div>
                </div>

                <div className="flex justify-end pt-4">
                    <button
                        type="submit"
                        className="bg-amber-900 hover:bg-black text-white font-black uppercase tracking-widest text-xs py-5 px-12 rounded-2xl flex items-center gap-3 transition-all active:scale-95 shadow-xl shadow-amber-900/30"
                    >
                        <Save size={16} /> {saved ? 'Keys Purified & Synced!' : 'Sync Master Keys'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default PaymentSettings;
