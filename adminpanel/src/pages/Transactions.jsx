import React, { useState, useEffect } from 'react';
import API from '../api';
import { CreditCard, Filter, Download, IndianRupee, CheckCircle, Clock } from 'lucide-react';

const normalizeOrderStatus = (status) => {
    const map = {
        Pending: 'New Order Recieved',
        'Order Confirmed': 'New Order Recieved',
        Processing: 'Order Packed',
        'In-Production': 'Order Packed',
        'Out for Delhivary': 'Out for Delivery',
        Delhivered: 'Delivered',
    };
    return map[status] || status || 'New Order Recieved';
};

const STATUS_COLORS = { 'New Order Recieved': 'bg-yellow-100 text-yellow-800', 'Order Packed': 'bg-blue-100 text-blue-800', Shipped: 'bg-purple-100 text-purple-800', 'Out for Delivery': 'bg-indigo-100 text-indigo-800', Delivered: 'bg-green-100 text-green-800', Canceled: 'bg-red-100 text-red-800' };

const Transactions = () => {
    const [orders, setOrders] = useState([]);
    const [filter, setFilter] = useState('All');
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({ totalRevenue: 0, paidCount: 0, unpaidCount: 0 });
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalItems, setTotalItems] = useState(0);
    const limit = 20;

    useEffect(() => {
        const fetch = async () => {
            setLoading(true);
            try {
                let url = `/api/orders?page=${currentPage}&limit=${limit}`;
                if (startDate && endDate) url += `&startDate=${startDate}&endDate=${endDate}`;
                if (filter === 'Paid') url += '&isPaid=true';
                if (filter === 'Pending') url += '&isPaid=false';

                const { data } = await API.get(url);
                setOrders(data.orders || []);
                setTotalPages(data.pages || 1);
                setTotalItems(data.total || 0);
                setStats({
                    totalRevenue: data.totalRevenue || 0,
                    paidCount: data.paidCount || 0,
                    unpaidCount: data.unpaidCount || 0,
                });
            }
            catch { /* ignore */ }
            finally { setLoading(false); }
        };
        fetch();
    }, [currentPage, filter, startDate, endDate]);

    useEffect(() => {
        setCurrentPage(1);
    }, [filter, startDate, endDate]);

    const filtered = orders; // Filtering is now handled by the server

    const exportCSV = () => {
        const rows = [['Order ID', 'Customer', 'Mobile Number', 'Amount', 'Paid', 'Status', 'Date']];
        filtered.forEach(o => rows.push([
            o._id,
            o.user?.name || 'Guest',
            o.shippingAddress?.phone || o.user?.phone || 'N/A',
            o.totalPrice,
            o.isPaid ? 'Yes' : 'No',
            o.status,
            new Date(o.createdAt).toLocaleDateString()
        ]));
        const csv = rows.map(r => r.join(',')).join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'transactions.csv'; a.click();
    };

    const cards = [
        { title: 'Total Revenue', value: `₹${stats.totalRevenue.toLocaleString('en-IN')}`, icon: IndianRupee, color: 'text-green-600', bgColor: 'bg-green-50' },
        { title: 'Paid Orders', value: stats.paidCount, icon: CheckCircle, color: 'text-blue-600', bgColor: 'bg-blue-50' },
    ];

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-black text-gray-900 flex items-center gap-3">
                        Transactions
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">Review your payment logs and reconcile orders.</p>
                </div>
                <button onClick={exportCSV} className="bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 shadow-sm shadow-green-600/20 transition active:scale-95">
                    <Download size={16} /> Export CSV
                </button>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                {cards.map((card) => (
                    <div key={card.title} className="bg-white rounded-2xl border p-6 shadow-sm flex justify-between items-center">
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-wider text-gray-400 mb-1">{card.title}</p>
                            <h2 className={`text-3xl font-black ${card.color}`}>{card.value}</h2>
                        </div>
                        <div className={`p-4 rounded-2xl ${card.bgColor}`}>
                            <card.icon className={`${card.color} w-8 h-8`} />
                        </div>
                    </div>
                ))}
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                {/* Filter tabs and Date Picker */}
                <div className="px-6 py-4 border-b border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gray-50/50">
                    <div className="flex items-center gap-4">
                        <div className="flex items-center text-gray-400"><Filter size={16} className="mr-2" /> <span className="text-[10px] font-black uppercase tracking-wider">Filters:</span></div>
                        <div className="flex gap-2">
                            {['All', 'Paid'].map(f => (
                                <button key={f} onClick={() => setFilter(f)} className={`px-5 py-2 rounded-full text-xs font-bold transition ${filter === f ? 'bg-amber-900 text-white shadow-md shadow-amber-900/20' : 'bg-white border text-gray-500 hover:bg-gray-100'}`}>{f}</button>
                            ))}
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2">
                            <span className="text-[10px] font-black uppercase text-gray-400">From:</span>
                            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="text-xs border rounded-lg px-3 py-1.5 outline-none focus:ring-2 focus:ring-amber-100" />
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-[10px] font-black uppercase text-gray-400">To:</span>
                            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="text-xs border rounded-lg px-3 py-1.5 outline-none focus:ring-2 focus:ring-amber-100" />
                        </div>
                        {(startDate || endDate) && (
                            <button onClick={() => { setStartDate(''); setEndDate(''); }} className="text-[10px] font-black text-red-500 uppercase hover:underline">Clear</button>
                        )}
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-100">
                        <thead className="bg-white">
                            <tr>
                                {['Order ID', 'Customer', 'Mobile', 'Amount', 'Txn ID', 'Method', 'Payment', 'Order Status', 'Date'].map(h => (
                                    <th key={h} className="px-6 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 bg-white">
                            {loading ? <tr><td colSpan="6" className="py-12 text-center text-gray-400">Loading…</td></tr>
                                : filtered.length === 0 ? <tr><td colSpan="6" className="py-12 text-center text-gray-400 italic">No transactions found.</td></tr>
                                    : filtered.map(o => (
                                        <tr key={o._id} className="hover:bg-amber-50/30 transition-colors">
                                            <td className="px-6 py-4 text-xs font-mono text-gray-500 bg-gray-50/50 border-r border-gray-50">{o._id.slice(-8).toUpperCase()}</td>
                                            <td className="px-6 py-4 text-sm font-bold text-gray-800">{o.user?.name || 'Guest'}</td>
                                            <td className="px-6 py-4 text-sm font-medium text-gray-600 italic">
                                                {o.shippingAddress?.phone || o.user?.phone || 'N/A'}
                                            </td>
                                            <td className="px-6 py-4 text-sm font-black text-gray-900 flex items-center gap-1">
                                                ₹ {o.totalPrice?.toLocaleString('en-IN')}
                                            </td>
                                            <td className="px-6 py-4 text-[11px] font-mono text-gray-400">
                                                {o.paymentResult?.id || <span className="italic text-gray-300">—</span>}
                                            </td>
                                            <td className="px-6 py-4 text-[11px] font-bold text-gray-500 uppercase tracking-wide">
                                                {o.paymentMethod || '—'}
                                            </td>
                                            <td className="px-6 py-4">
                                                {o.isPaid
                                                    ? <span title={o.paymentResult?.status_message || 'Paid'} className="px-3 py-1 bg-green-50 text-green-600 border border-green-200 text-[10px] uppercase tracking-wider font-black rounded-full flex items-center gap-1 w-max"><CheckCircle size={10} /> Paid</span>
                                                    : <span title={o.paymentResult?.status_message || 'Pending'} className="px-3 py-1 bg-amber-50 text-amber-600 border border-amber-200 text-[10px] uppercase tracking-wider font-black rounded-full flex items-center gap-1 w-max"><Clock size={10} /> Pending</span>
                                                }
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`px-3 py-1 text-[10px] border tracking-wider uppercase font-black rounded-full ${STATUS_COLORS[normalizeOrderStatus(o.orderStatus)] || 'bg-gray-100 text-gray-800 border-gray-200'}`}>{normalizeOrderStatus(o.orderStatus)}</span>
                                            </td>
                                            <td className="px-6 py-4 text-sm font-medium text-gray-500">{new Date(o.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}</td>
                                        </tr>
                                    ))}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {!loading && totalPages > 1 && (
                    <div className="px-6 py-4 bg-gray-50/50 border-t border-gray-100 flex items-center justify-between">
                        <p className="text-xs text-gray-500 font-medium">
                            Showing {(currentPage - 1) * limit + 1} to {Math.min(currentPage * limit, totalItems)} of {totalItems} transactions
                        </p>
                        <div className="flex gap-2">
                            <button
                                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                disabled={currentPage === 1}
                                className="px-4 py-2 border rounded-xl text-xs font-black uppercase tracking-wider disabled:opacity-50 hover:bg-white transition"
                            >
                                Previous
                            </button>
                            <div className="flex items-center px-4 text-xs font-black text-gray-400">
                                Page {currentPage} of {totalPages}
                            </div>
                            <button
                                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                disabled={currentPage === totalPages}
                                className="px-4 py-2 border rounded-xl text-xs font-black uppercase tracking-wider disabled:opacity-50 hover:bg-white transition"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
export default Transactions;
