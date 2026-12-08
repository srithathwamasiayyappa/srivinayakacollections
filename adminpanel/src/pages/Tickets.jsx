import React, { useState, useEffect } from 'react';
import API from '../api';
import { Eye, Search, AlertTriangle, Send } from 'lucide-react';

const STATUS_COLORS = { 'Open': 'bg-red-100 text-red-800', 'In Progress': 'bg-blue-100 text-blue-800', 'Closed': 'bg-green-100 text-green-800' };

const Tickets = () => {
    const [tickets, setTickets] = useState([]);
    const [selectedTicket, setSelectedTicket] = useState(null);
    const [reply, setReply] = useState('');
    const [filter, setFilter] = useState('All');
    const [loading, setLoading] = useState(true);

    useEffect(() => { fetchAll(); }, []);
    const fetchAll = async () => { setLoading(true); try { const { data } = await API.get('/api/tickets'); setTickets(data); if (selectedTicket) { setSelectedTicket(data.find(t => t._id === selectedTicket._id)); } } catch (e) { } finally { setLoading(false); } };

    const handleReply = async (e) => {
        e.preventDefault(); if (!reply.trim()) return;
        try { await API.post(`/api/tickets/${selectedTicket._id}/reply`, { message: reply }); setReply(''); await fetchAll(); } catch { alert('Failed to send reply'); }
    };

    const updateStatus = async (status) => {
        try { await API.patch(`/api/tickets/${selectedTicket._id}/status`, { status }); await fetchAll(); } catch { alert('Failed to update status'); }
    };

    const filtered = filter === 'All' ? tickets : tickets.filter(t => t.status === filter);

    return (
        <div className="p-6 flex h-[calc(100vh-64px)] overflow-hidden gap-6">
            <div className="w-1/3 flex flex-col h-full bg-white border border-gray-200 rounded-xl shadow-sm">
                <div className="p-4 border-b">
                    <h1 className="text-xl font-bold mb-4">Support Tickets</h1>
                    <select className="w-full p-2 border rounded font-semibold text-sm outline-none focus:border-amber-500" value={filter} onChange={e => setFilter(e.target.value)}>
                        <option value="All">All Tickets</option><option value="Open">Open</option><option value="In Progress">In Progress</option><option value="Closed">Closed</option>
                    </select>
                </div>
                <div className="flex-1 overflow-y-auto">
                    {loading ? <p className="text-center p-4 text-gray-500">Loading...</p> : filtered.length === 0 ? <p className="text-center p-4 text-gray-500 italic">No tickets found.</p> :
                        filtered.map(t => (
                            <div key={t._id} onClick={() => setSelectedTicket(t)} className={`p-4 border-b cursor-pointer transition ${selectedTicket?._id === t._id ? 'bg-amber-50 border-amber-200' : 'hover:bg-gray-50'}`}>
                                <div className="flex justify-between items-start mb-1"><span className="font-mono text-xs font-bold text-gray-500">{t.ticketNumber}</span><span className={`px-2 py-0.5 text-xs font-bold rounded-full ${STATUS_COLORS[t.status]}`}>{t.status}</span></div>
                                <h3 className="font-bold text-sm text-gray-900 line-clamp-1">{t.subject}</h3>
                                <p className="text-xs text-gray-500 mt-1">{t.name} · {new Date(t.createdAt).toLocaleDateString()}</p>
                            </div>
                        ))
                    }
                </div>
            </div>

            <div className="flex-1 bg-white border border-gray-200 flex flex-col rounded-xl shadow-sm overflow-hidden">
                {!selectedTicket ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-gray-400 gap-3"><Eye size={48} /><p>Select a ticket to view conversation</p></div>
                ) : (
                    <>
                        <div className="p-4 border-b bg-gray-50 flex justify-between items-center shrink-0">
                            <div><h2 className="font-bold text-lg">{selectedTicket.subject}</h2><p className="text-sm text-gray-500">{selectedTicket.name} ({selectedTicket.email}) · {selectedTicket.ticketNumber}</p></div>
                            <div className="flex items-center gap-2">
                                <span className="text-sm font-semibold text-gray-500 mr-2">Status:</span>
                                <select className={`p-2 rounded text-sm font-bold border outline-none ${STATUS_COLORS[selectedTicket.status]}`} value={selectedTicket.status} onChange={e => updateStatus(e.target.value)}>
                                    <option value="Open">Open</option><option value="In Progress">In Progress</option><option value="Closed">Closed</option>
                                </select>
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50">
                            {selectedTicket.messages.map((m, idx) => (
                                <div key={idx} className={`flex flex-col max-w-[80%] ${m.sender === 'admin' ? 'ml-auto items-end' : 'mr-auto items-start'}`}>
                                    <span className="text-xs text-gray-400 mb-1">{m.sender === 'admin' ? 'Support Team' : selectedTicket.name} · {new Date(m.createdAt).toLocaleString()}</span>
                                    <div className={`p-3 rounded-xl border whitespace-pre-wrap ${m.sender === 'admin' ? 'bg-amber-600 text-white border-amber-700 rounded-tr-none' : 'bg-white border-gray-200 text-gray-800 rounded-tl-none shadow-sm'}`}>
                                        {m.message}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="p-4 bg-white border-t shrink-0">
                            <form onSubmit={handleReply} className="flex gap-2">
                                <input type="text" className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none" placeholder="Type a reply..." value={reply} onChange={e => setReply(e.target.value)} disabled={selectedTicket.status === 'Closed'} />
                                <button type="submit" disabled={!reply.trim() || selectedTicket.status === 'Closed'} className="px-6 py-3 bg-amber-600 hover:bg-amber-700 disabled:bg-gray-300 text-white font-bold rounded-lg transition flex items-center gap-2"><Send size={18} /> Reply</button>
                            </form>
                            {selectedTicket.status === 'Closed' && <p className="text-xs text-center text-red-500 mt-2 font-semibold">Cannot reply to a closed ticket. Reopen to send message.</p>}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};
export default Tickets;
