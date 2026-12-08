import React, { useEffect, useState } from 'react';
import API from '../api';
import { Eye, X } from 'lucide-react';

const formatOrderDateTime = (value) => {
    if (!value) return { date: 'N/A', time: '' };
    const date = new Date(value);
    return {
        date: date.toLocaleDateString('en-IN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
        }),
        time: date.toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
        }),
    };
};

const MissedBookings = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchInput, setSearchInput] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [orderLoading, setOrderLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [meta, setMeta] = useState({
        page: 1,
        pages: 1,
        limit: 8,
        total: 0,
        totalUnpaid: 0,
        todayUnpaid: 0,
    });

    const ordersPerPage = meta.limit || 8;

    const loadOrders = async (page = currentPage, query = searchTerm) => {
        setLoading(true);
        try {
            const { data } = await API.get(
                `/api/orders/missed-bookings?page=${page}&limit=${ordersPerPage}&search=${encodeURIComponent(query || '')}`
            );

            const items = Array.isArray(data) ? data : data.orders || [];
            setOrders(items);

            if (data && !Array.isArray(data)) {
                setMeta({
                    page: data.page || page,
                    pages: data.pages || 1,
                    limit: data.limit || ordersPerPage,
                    total: data.total || items.length,
                    totalUnpaid: data.totalUnpaid ?? items.length,
                    todayUnpaid: data.todayUnpaid ?? 0,
                });

                if ((data.page || page) > (data.pages || 1) && (data.pages || 1) > 0) {
                    setCurrentPage(data.pages || 1);
                }
            }
        } catch (error) {
            console.error('Failed to load missed bookings', error);
            alert('Unable to load missed bookings.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            setSearchTerm(searchInput.trim());
            setCurrentPage(1);
        }, 300);

        return () => clearTimeout(timer);
    }, [searchInput]);

    useEffect(() => {
        loadOrders(currentPage, searchTerm);
    }, [currentPage, searchTerm]);

    const openOrder = async (orderId) => {
        setOrderLoading(true);
        setSelectedOrder(null);
        try {
            const { data } = await API.get(`/api/orders/${orderId}`);
            setSelectedOrder(data);
        } catch (error) {
            console.error('Failed to load order details', error);
            alert('Unable to load order details.');
        } finally {
            setOrderLoading(false);
        }
    };

    const markAsPaid = async (orderId) => {
        if (!window.confirm('Mark this order as paid?')) return;

        try {
            await API.put(`/api/orders/${orderId}/pay`, {
                id: 'MANUAL',
                status: 'success',
                update_time: new Date().toISOString(),
                email_address: selectedOrder?.user?.email || '',
            });

            setSelectedOrder(null);
            await loadOrders(currentPage, searchTerm);
        } catch (error) {
            console.error('Failed to mark order as paid', error);
            alert('Failed to mark order as paid.');
        }
    };

    const safeCurrentPage = Math.min(currentPage, meta.pages || 1);
    const paginatedOrders = orders;
    const startItem = meta.total === 0 ? 0 : (safeCurrentPage - 1) * ordersPerPage + 1;
    const endItem = Math.min(safeCurrentPage * ordersPerPage, meta.total);

    const pageNumbers = (() => {
        const totalPages = meta.pages || 1;
        const windowSize = 4;
        if (totalPages <= windowSize) {
            return Array.from({ length: totalPages }, (_, index) => index + 1);
        }

        const start = Math.min(Math.max(1, safeCurrentPage), totalPages - (windowSize - 1));
        return Array.from({ length: windowSize }, (_, index) => start + index);
    })();

    return (
        <div className="p-6">
            <div className="mb-5">
                <h1 className="text-3xl font-black text-slate-950">Missed Bookings</h1>
                <p className="mt-2 text-sm text-slate-500">
                    Review unpaid orders and follow up on pending payments.
                </p>
            </div>

            <div className="mb-6 grid gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:grid-cols-[minmax(0,1fr)_240px]">
                <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Search</label>
                    <input
                        type="text"
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        placeholder="Order ID, customer, phone..."
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-900 outline-none transition focus:border-rose-300 focus:bg-white focus:ring-2 focus:ring-rose-100"
                    />
                </div>
                <button
                    onClick={() => loadOrders(currentPage, searchTerm)}
                    className="mt-auto h-[50px] rounded-2xl bg-rose-700 px-6 text-xs font-black uppercase tracking-[0.2em] text-white transition hover:bg-rose-800 active:scale-[0.98]"
                >
                    Refresh
                </button>
            </div>

            <div className="mb-6 grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Total Unpaid Orders</p>
                    <p className="mt-2 text-3xl font-black text-slate-950">{meta.totalUnpaid || 0}</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Today</p>
                    <p className="mt-2 text-3xl font-black text-slate-950">{meta.todayUnpaid || 0}</p>
                </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                {loading ? (
                    <div className="p-8 text-gray-500">Loading missed bookings...</div>
                ) : (
                    <table className="min-w-full divide-y divide-slate-200">
                        <thead className="bg-slate-50">
                            <tr>
                                <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-widest text-slate-400">S.No</th>
                                <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-widest text-slate-400">Order ID</th>
                                <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-widest text-slate-400">Customer</th>
                                <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-widest text-slate-400">Phone</th>
                                <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-widest text-slate-400">Date</th>
                                <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-widest text-slate-400">Total</th>
                                <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-widest text-slate-400">Status</th>
                                <th className="px-6 py-4 text-right text-xs font-black uppercase tracking-widest text-slate-400">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {paginatedOrders.length === 0 ? (
                                <tr>
                                    <td colSpan="8" className="py-16 text-center text-sm text-slate-400">
                                        No missed bookings found.
                                    </td>
                                </tr>
                            ) : (
                                paginatedOrders.map((order, index) => {
                                    const { date, time } = formatOrderDateTime(order.createdAt);
                                    return (
                                        <tr key={order._id} className="hover:bg-rose-50/30 transition-colors">
                                            <td className="px-6 py-4 text-sm text-slate-500">
                                                {(safeCurrentPage - 1) * ordersPerPage + index + 1}
                                            </td>
                                            <td className="px-6 py-4 text-sm font-mono font-semibold text-slate-700">
                                                {order._id.slice(0, 10).toUpperCase()}
                                            </td>
                                            <td className="px-6 py-4 text-sm font-semibold text-slate-900">
                                                {order.user?.name || 'Guest'}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-slate-600">
                                                {order.shippingAddress?.phone || order.user?.phone || 'N/A'}
                                            </td>
                                            <td className="px-6 py-4 text-sm">
                                                <div className="flex flex-col leading-tight">
                                                    <span className="font-medium text-slate-900">{date}</span>
                                                    <span className="mt-1 text-[11px] uppercase tracking-wider text-slate-400">{time}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-sm font-black text-slate-900">
                                                Rs. {Number(order.totalPrice || 0).toLocaleString('en-IN')}
                                            </td>
                                            <td className="px-6 py-4 text-sm">
                                                <div className="flex flex-col gap-1">
                                                    <span className={`inline-flex items-center justify-center rounded-full border px-3 py-1 text-[10px] font-black uppercase tracking-widest ${
                                                        order.paymentResult?.status === 'userCancelled' 
                                                            ? 'border-orange-200 bg-orange-100 text-orange-700' 
                                                            : order.paymentResult?.status === 'failure' 
                                                                ? 'border-rose-200 bg-rose-100 text-rose-700'
                                                                : 'border-amber-200 bg-amber-50 text-amber-700'
                                                    }`}>
                                                        {order.paymentResult?.status || 'Unpaid'}
                                                    </span>
                                                    {order.paymentResult?.status_message && 
                                                        !['NA', 'NULL', 'UNDEFINED', ''].includes(String(order.paymentResult.status_message).toUpperCase().trim()) && (
                                                        <span className="text-[9px] text-slate-400 font-medium truncate max-w-[150px]" title={order.paymentResult.status_message}>
                                                            {order.paymentResult.status_message}
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <button
                                                    type="button"
                                                    onClick={() => openOrder(order._id)}
                                                    className="inline-flex items-center text-rose-700 hover:text-rose-900"
                                                >
                                                    <Eye size={16} className="mr-1" /> View Order
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                )}
            </div>

            {!loading && meta.total > 0 && (
                <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm md:flex-row md:items-center md:justify-between">
                    <p className="text-sm font-medium text-slate-500">
                        Showing {startItem} to {endItem} of {meta.total} missed bookings
                    </p>
                    <div className="flex flex-wrap items-center justify-end gap-2">
                        <button
                            onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                            disabled={safeCurrentPage === 1}
                            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-black uppercase tracking-[0.18em] text-slate-600 transition hover:border-amber-300 hover:text-amber-900 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Previous
                        </button>
                        {pageNumbers.map((page) => (
                            <button
                                key={page}
                                onClick={() => setCurrentPage(page)}
                                className={`min-w-[42px] rounded-xl px-3 py-2 text-sm font-black transition ${
                                    safeCurrentPage === page
                                        ? 'bg-amber-950 text-white'
                                        : 'border border-slate-200 text-slate-600 hover:border-amber-300 hover:text-amber-900'
                                }`}
                            >
                                {page}
                            </button>
                        ))}
                        <button
                            onClick={() => setCurrentPage((page) => Math.min(meta.pages || 1, page + 1))}
                            disabled={safeCurrentPage === (meta.pages || 1)}
                            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-black uppercase tracking-[0.18em] text-slate-600 transition hover:border-amber-300 hover:text-amber-900 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Next
                        </button>
                    </div>
                </div>
            )}

            {(orderLoading || selectedOrder) && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-3xl rounded-3xl bg-white shadow-2xl">
                        <div className="flex items-start justify-between border-b border-slate-100 p-5">
                            <div>
                                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-rose-500">Order Details</p>
                                <h2 className="mt-1 text-xl font-black text-slate-950">
                                    {orderLoading ? 'Loading...' : `#${selectedOrder?._id?.slice(0, 10)?.toUpperCase()}`}
                                </h2>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedOrder(null)}
                                className="rounded-full border border-slate-200 p-2 text-slate-500 hover:bg-slate-50"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {orderLoading ? (
                            <div className="p-8 text-sm text-slate-500">Loading order details...</div>
                        ) : selectedOrder ? (
                            <div className="max-h-[75vh] overflow-y-auto p-5">
                                <div className="grid gap-4 md:grid-cols-2">
                                    <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Customer</p>
                                        <p className="mt-2 font-bold text-slate-950">{selectedOrder.user?.name || 'Guest'}</p>
                                        <p className="mt-1 text-sm text-slate-600">{selectedOrder.user?.email || 'No email'}</p>
                                        <p className="mt-1 text-sm text-slate-600">{selectedOrder.shippingAddress?.phone || selectedOrder.user?.phone || 'No phone'}</p>
                                    </div>

                                    <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Shipping</p>
                                        <p className="mt-2 text-sm font-medium text-slate-900">{selectedOrder.shippingAddress?.address || 'N/A'}</p>
                                        <p className="mt-1 text-sm text-slate-600">
                                            {selectedOrder.shippingAddress?.city || ''} {selectedOrder.shippingAddress?.postalCode || ''}
                                        </p>
                                        <p className="mt-1 text-sm text-slate-600">{selectedOrder.shippingAddress?.country || ''}</p>
                                    </div>
                                </div>

                                <div className="mt-4 grid gap-4 md:grid-cols-3">
                                    <div className="rounded-2xl border border-slate-100 p-4">
                                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Payment</p>
                                        <p className="mt-2 font-bold text-slate-950">{selectedOrder.paymentMethod || 'Online'}</p>
                                        <p className="mt-1 text-sm text-amber-700">{selectedOrder.isPaid ? 'Paid' : 'Unpaid'}</p>
                                        {!selectedOrder.isPaid && (
                                            <button
                                                type="button"
                                                onClick={() => markAsPaid(selectedOrder._id)}
                                                className="mt-3 inline-flex items-center rounded-xl bg-emerald-600 px-4 py-2 text-xs font-black uppercase tracking-[0.18em] text-white transition hover:bg-emerald-700"
                                            >
                                                Mark as Paid
                                            </button>
                                        )}
                                    </div>
                                    <div className="rounded-2xl border border-slate-100 p-4">
                                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Total</p>
                                        <p className="mt-2 font-black text-slate-950">Rs. {Number(selectedOrder.totalPrice || 0).toLocaleString('en-IN')}</p>
                                        <p className="mt-1 text-sm text-slate-500">Placed on {formatOrderDateTime(selectedOrder.createdAt).date}</p>
                                    </div>
                                    <div className="rounded-2xl border border-slate-100 p-4">
                                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Status</p>
                                        <p className="mt-2 font-bold text-slate-950">{selectedOrder.orderStatus || 'Order Confirmed'}</p>
                                        {selectedOrder.paymentResult?.id && (
                                            <p className="mt-1 break-all text-xs text-slate-500">Txn: {selectedOrder.paymentResult.id}</p>
                                        )}
                                    </div>
                                </div>

                                <div className="mt-4 rounded-2xl border border-slate-100">
                                    <div className="border-b border-slate-100 px-4 py-3">
                                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Items</p>
                                    </div>
                                    <div className="divide-y divide-slate-100">
                                        {(selectedOrder.orderItems || []).map((item, idx) => (
                                            <div key={idx} className="flex items-start justify-between gap-4 px-4 py-3">
                                                <div>
                                                    <p className="font-semibold text-slate-950">{item.name}</p>
                                                    <p className="mt-1 text-sm text-slate-500">Qty: {item.qty}</p>
                                                </div>
                                                <p className="whitespace-nowrap font-semibold text-slate-900">
                                                    Rs. {(Number(item.price || 0) * Number(item.qty || 0)).toLocaleString('en-IN')}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ) : null}
                    </div>
                </div>
            )}
            </div>
    );
};

export default MissedBookings;
