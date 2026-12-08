import React, { useState, useEffect } from 'react';
import API from '../api';
import { Mail, Trash2, Search, Download } from 'lucide-react';

const Subscribers = () => {
    const [subscribers, setSubscribers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchSubscribers();
    }, []);

    const fetchSubscribers = async () => {
        try {
            const { data } = await API.get('/api/newsletter');
            setSubscribers(data);
        } catch (error) {
            console.error('Error fetching subscribers:', error);
        } finally {
            setLoading(false);
        }
    };

    const deleteSubscriber = async (id) => {
        if (!window.confirm('Are you sure you want to remove this subscriber?')) return;
        try {
            await API.delete(`/api/newsletter/${id}`);
            setSubscribers(subscribers.filter(s => s._id !== id));
        } catch (error) {
            console.error('Error deleting subscriber:', error);
        }
    };

    const downloadCSV = () => {
        const headers = ['Email', 'Subscribed At'];
        const rows = subscribers.map(s => [s.email, new Date(s.subscribedAt).toLocaleString()]);
        const content = [headers, ...rows].map(e => e.join(",")).join("\n");
        const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", `subscribers_${new Date().toLocaleDateString()}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const filteredSubscribers = subscribers.filter(s =>
        s.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return <div className="p-8 text-center bg-[#FDFBF9] min-h-screen">Loading Heritage Circle...</div>;

    return (
        <div className="p-8 bg-[#FDFBF9] min-h-screen font-sans">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
                <div>
                    <h1 className="text-3xl font-serif text-[#2D241E] mb-2 italic">Heritage Circle</h1>
                    <p className="text-sm text-gray-500 uppercase tracking-widest font-bold">Newsletter Subscribers Archive</p>
                </div>
                <div className="flex gap-4 w-full md:w-auto">
                    <button
                        onClick={downloadCSV}
                        className="flex items-center gap-2 bg-[#2D241E] text-white px-6 py-3 rounded-xl hover:bg-[#4A3B30] transition shadow-lg text-sm font-bold uppercase tracking-wider"
                    >
                        <Download size={18} /> Export CSV
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-[2rem] shadow-xl border border-[#EADECB] overflow-hidden">
                <div className="p-6 border-b border-[#EADECB] bg-[#FCFAF7] flex items-center gap-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search subscribers by email..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-12 pr-4 py-3 rounded-2xl border border-[#EADECB] focus:outline-none focus:border-[#A67C3D] transition bg-white text-sm"
                        />
                    </div>
                    <div className="px-4 py-2 bg-[#EADECB]/30 rounded-xl text-[#2D241E] font-bold text-xs uppercase tracking-tighter">
                        {filteredSubscribers.length} Members
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-[#FCFAF7] text-[#2D241E] uppercase text-[10px] font-black tracking-[0.2em]">
                                <th className="px-8 py-5 border-b border-[#EADECB]">Email Address</th>
                                <th className="px-8 py-5 border-b border-[#EADECB]">Subscription Date</th>
                                <th className="px-8 py-5 border-b border-[#EADECB] text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EADECB]/50">
                            {filteredSubscribers.length > 0 ? filteredSubscribers.map((sub) => (
                                <tr key={sub._id} className="hover:bg-[#FCFAF7] transition group">
                                    <td className="px-8 py-5">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-[#EADECB]/20 flex items-center justify-center text-[#A67C3D]">
                                                <Mail size={18} />
                                            </div>
                                            <span className="font-medium text-[#2D241E]">{sub.email}</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-5 text-gray-400 text-sm">
                                        {new Date(sub.subscribedAt).toLocaleDateString('en-IN', {
                                            day: '2-digit',
                                            month: 'short',
                                            year: 'numeric',
                                            hour: '2-digit',
                                            minute: '2-digit'
                                        })}
                                    </td>
                                    <td className="px-8 py-5 text-right">
                                        <button
                                            onClick={() => deleteSubscriber(sub._id)}
                                            className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="3" className="px-8 py-20 text-center text-gray-400 italic font-serif text-lg">
                                        No members have entered the circle yet.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Subscribers;
