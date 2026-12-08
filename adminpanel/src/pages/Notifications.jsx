import React, { useState } from 'react';
import { Send, Smartphone, Bell, AlertTriangle } from 'lucide-react';

const Notifications = () => {
    const [title, setTitle] = useState('');
    const [message, setMessage] = useState('');
    const [status, setStatus] = useState('');

    const sendPush = async (e) => {
        e.preventDefault();
        try {
            setStatus('sending');
            const { data } = await API.post('/api/app-management/push-notifications', { title, message });
            setStatus('success');
            setTimeout(() => {
                setStatus('');
                setTitle('');
                setMessage('');
            }, 3000);
        } catch (error) {
            console.error("Failed to push", error);
            setStatus('error');
        }
    };

    return (
        <div className="p-6 max-w-4xl">
            <h1 className="text-3xl font-bold mb-2 flex items-center gap-3"><Bell className="text-amber-600" /> Push Notifications</h1>
            <p className="text-sm text-gray-500 mb-8">Send marketing or alert notifications to all registered devices.</p>

            <div className="flex gap-8">
                <div className="flex-1">
                    <form onSubmit={sendPush} className="bg-white p-6 rounded-xl border shadow-sm">
                        <div className="mb-4">
                            <label className="block text-sm font-bold mb-1">Notification Title *</label>
                            <input required maxLength="50" className="w-full p-3 border rounded focus:ring-2 focus:ring-amber-500 outline-none" placeholder="e.g. Flash Sale Live!" value={title} onChange={e => setTitle(e.target.value)} />
                        </div>
                        <div className="mb-6">
                            <label className="block text-sm font-bold mb-1">Message Body *</label>
                            <textarea required maxLength="150" rows="3" className="w-full p-3 border rounded focus:ring-2 focus:ring-amber-500 outline-none resize-none" placeholder="Get 50% off on all Silk Sarees. Tap to shop!" value={message} onChange={e => setMessage(e.target.value)} />
                        </div>
                        <button type="submit" disabled={status === 'sending'} className="w-full py-4 bg-amber-600 text-white rounded-lg font-bold flex items-center justify-center gap-2 hover:bg-amber-700 disabled:opacity-50">
                            {status === 'sending' ? 'Broadcasting...' : <><Send size={18} /> Broadcast to All Devices</>}
                        </button>

                        {status === 'success' && <p className="mt-4 text-green-600 font-bold text-center bg-green-50 py-2 rounded">✓ Notification broadcast queued successfully!</p>}
                    </form>

                    <div className="mt-6 bg-blue-50 border border-blue-200 p-4 rounded-xl flex gap-3 text-blue-800">
                        <AlertTriangle className="shrink-0 mt-0.5" size={18} />
                        <p className="text-sm"><strong>Note:</strong> Real push notifications require configuring Firebase Cloud Messaging (FCM) credentials in your environment variables.</p>
                    </div>
                </div>

                <div className="w-80 shrink-0">
                    <p className="font-bold text-sm text-gray-400 uppercase tracking-widest mb-3 text-center">Preview</p>
                    <div className="relative w-full h-[600px] border-8 border-gray-900 rounded-[3rem] shadow-2xl overflow-hidden bg-gray-50 relative">
                        <div className="absolute top-0 inset-x-0 h-6 bg-gray-900 rounded-b-3xl mx-24 z-10"></div>

                        <div className="absolute top-20 inset-x-4 bg-white/80 backdrop-blur border border-white p-4 rounded-2xl shadow-lg transition-all duration-300" style={{ transform: title ? 'translateY(0)' : 'translateY(-20px)', opacity: title ? 1 : 0.5 }}>
                            <div className="flex gap-3">
                                <div className="w-10 h-10 bg-amber-600 rounded-xl flex items-center justify-center text-white shrink-0 font-serif font-black">S</div>
                                <div>
                                    <h4 className="font-bold text-[15px] text-gray-900 leading-tight">{title || 'Notification Title'}</h4>
                                    <p className="text-gray-600 text-sm mt-0.5 leading-snug">{message || 'Your notification message will appear here. Keep it concise and engaging.'}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
export default Notifications;
