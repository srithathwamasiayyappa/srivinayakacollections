import React, { useEffect, useState } from 'react';
import API from '../api';
import { CheckCircle, Eye, Store, XCircle } from 'lucide-react';

const STORE_DETAILS = {
    name: 'Sri Vinayaka Collections',
    address: 'H.No 6-4-469/1, Krishna Nagar Colony, Beside Axis Bank Lane, Musheerabad',
    city: 'Hyderbad',
    state: 'Telangana',
    postalCode: '500080',
    phone: '9392239145',
};

const INVOICE_ACCOUNT_DETAILS = {
    accountNumber: 'NO2311',
    customerId: '4002069569',
    fromName: 'SRI VINAYAKA COLLECTIONS',
    fromAddress1: 'H.No 6-4-469/1, Krishna Nagar Colony, Beside Axis Bank Lane, Musheerabad',
    fromAddress2: 'Hyderbad-500080, Telangana',
    fromPhone: '9392239145',
};

const money = (value) => `Rs. ${Number(value || 0).toLocaleString('en-IN')}`;
const formatOrderId = (id) => (id || '').toString().slice(0, 10).toUpperCase();
const formatDateTime = (value) => {
    if (!value) return { date: 'N/A', time: '' };
    const date = new Date(value);
    return {
        date: date.toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' }),
        time: date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }),
    };
};

const normalizeOrderStatus = (status) => {
    const map = {
        Pending: 'New Order Recieved',
        'Order Confirmed': 'New Order Recieved',
        Processing: 'Order Packed',
        'In-Production': 'Order Packed',
        Shipped: 'Ready to Pickup',
        'Out for Delivery': 'Ready to Pickup',
        'Out for Delhivary': 'Ready to Pickup',
        Delhivered: 'Delivered',
    };

    return map[status] || status || 'New Order Recieved';
};

const ACTIVE_BOOKING_STATUSES = ['Order Packed', 'Ready to Pickup', 'Delivered'];

const statusColors = {
    'New Order Recieved': 'bg-yellow-100 text-yellow-800',
    'Order Packed': 'bg-blue-100 text-blue-800',
    Shipped: 'bg-purple-100 text-purple-800',
    'Out for Delivery': 'bg-indigo-100 text-indigo-800',
    'Ready to Pickup': 'bg-indigo-100 text-indigo-800',
    Delivered: 'bg-green-100 text-green-800',
    Canceled: 'bg-red-100 text-red-800',
    Returned: 'bg-gray-100 text-gray-800',
};

const getPaginationPages = (currentPage, totalPages) => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, index) => index + 1);

    const pages = [1];
    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);

    if (start > 2) pages.push('start-ellipsis');
    for (let page = start; page <= end; page += 1) pages.push(page);
    if (end < totalPages - 1) pages.push('end-ellipsis');
    pages.push(totalPages);

    return pages;
};

const StoreBookings = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalOrders, setTotalOrders] = useState(0);
    const ordersPerPage = 10;

    const loadBookings = async () => {
        setLoading(true);
        try {
            const { data } = await API.get(`/api/orders?fulfillment=pickup&page=${currentPage}&limit=${ordersPerPage}&search=${encodeURIComponent(searchTerm)}`);
            const items = data.orders || [];
            setOrders(items);
            setTotalPages(data.pages || 1);
            setTotalOrders(data.total || items.length);
        } catch (error) {
            console.error(error);
            alert('Failed to load store bookings');
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (status) => {
        if (!selectedOrder) return;
        try {
            const statusToSend = status === 'New Order Recieved' ? 'Order Confirmed' : status;
            await API.put(`/api/orders/${selectedOrder._id}/status`, { orderStatus: statusToSend });
            setSelectedOrder(null);
            await loadBookings();
        } catch (error) {
            console.error(error);
            alert('Failed to update status');
        }
    };

    const buildInvoiceHtml = (order) => {
        const customerName = order.user?.name || 'Guest';
        const customerPhone = order.shippingAddress?.phone || order.user?.phone || 'No phone';
        const orderItems = order.orderItems || [];
        const totalUnits = orderItems.reduce((sum, item) => sum + (Number(item.qty || 0)), 0);
        const itemsPrice = Number(order.itemsPrice || 0);
        const discountAmount = Number(order.discountAmount || 0);
        const taxPrice = Number(order.taxPrice || 0);
        const shippingPrice = Number(order.shippingPrice || 0);
        const subtotal = itemsPrice - discountAmount;
        const totalPrice = Number(order.totalPrice || (subtotal + taxPrice + shippingPrice));
        const getItemImage = (item) => item.variant?.imageUrl || item.image || '';

        const itemsHtml = orderItems.map((item, index) => `
            <tr>
                <td>${index + 1}</td>
                <td style="font-weight: 600;">
                    <div style="display: flex; align-items: center; gap: 10px;">
                        ${getItemImage(item) ? `<img src="${getItemImage(item)}" alt="${item.name}" style="width: 40px; height: 40px; object-fit: cover; border-radius: 10px; border: 1px solid #e5e7eb;" />` : ''}
                        <div>
                            <div>${item.name}</div>
                            ${(item.variant?.color || item.variant?.size || item.variant?.sku) ? `
                                <div style="margin-top: 4px; font-size: 10px; color: #6b7280; text-transform: uppercase; letter-spacing: 0.08em;">
                                    ${[item.variant?.color ? `Color: ${item.variant.color}` : '', item.variant?.size ? `Size: ${item.variant.size}` : '', item.variant?.sku ? `SKU: ${item.variant.sku}` : ''].filter(Boolean).join(' | ')}
                                </div>
                            ` : ''}
                        </div>
                    </div>
                </td>
                <td>${item.qty}</td>
                <td>₹${Number(item.price).toLocaleString('en-IN')}</td>
                <td>₹${(Number(item.price || 0) * Number(item.qty || 0)).toLocaleString('en-IN')}</td>
            </tr>
        `).join('');

        return `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="utf-8" />
                <title>Invoice ${order._id}</title>
                <style>
                    body { font-family: 'Inter', system-ui, sans-serif; margin: 40px; color: #1f2937; line-height: 1.5; }
                    .top { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 40px; }
                    .brand { font-size: 32px; font-weight: 900; color: #1f172a; letter-spacing: -0.02em; }
                    .muted { color: #6b7280; font-size: 14px; }
                    .status-pill { display: inline-block; background: #e0f2f1; color: #00796b; padding: 6px 16px; border-radius: 999px; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; }
                    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 32px; margin-bottom: 40px; }
                    .card { border: 1px solid #f3f4f6; border-radius: 24px; padding: 24px; background: #fafafa; }
                    h3 { margin: 0 0 12px; font-size: 10px; text-transform: uppercase; letter-spacing: 0.1em; color: #9ca3af; font-weight: 800; }
                    table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                    th, td { border-bottom: 1px solid #f3f4f6; padding: 16px 12px; text-align: left; font-size: 14px; }
                    th { color: #9ca3af; font-size: 11px; text-transform: uppercase; letter-spacing: 0.1em; font-weight: 800; }
                    .pickup-box { margin-top: 16px; padding: 20px; background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 20px; }
                    .pickup-title { font-size: 10px; font-weight: 800; color: #16a34a; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 10px; }
                    .invoice-panels { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 16px; }
                    .invoice-panel { border: 1px solid #e5e7eb; border-radius: 18px; background: #fff; padding: 18px; }
                    .invoice-panel-title { font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.12em; color: #9ca3af; margin-bottom: 10px; }
                    .invoice-line { font-size: 14px; color: #111827; margin: 4px 0; }
                    .invoice-line strong { font-weight: 800; }
                    .total-box { margin-top: 40px; margin-left: auto; width: 340px; padding: 12px; }
                    .total-row { display: flex; justify-content: space-between; padding: 8px 0; font-size: 13px; font-weight: 800; text-transform: uppercase; color: #6b7280; letter-spacing: 0.05em; }
                    .total-row.discount, .total-row.delivery { color: #059669; }
                    .total-row.final { border-top: 2px solid #f3f4f6; margin-top: 12px; padding-top: 18px; font-size: 28px; font-weight: 900; color: #111827; font-style: italic; }
                </style>
            </head>
            <body>
                <div class="top">
                    <div>
                        <div class="brand">Sri Vinayaka Collections</div>
                        <div class="muted">Store Pickup – Tax Invoice / Bill of Supply</div>
                    </div>
                    <div style="text-align:right">
                        <div class="status-pill">${order.isPaid ? 'Payment Confirmed' : 'Payment Pending'}</div>
                        <div style="margin-top:16px; font-size: 14px;"><strong>Order:</strong> #${order._id?.toString().slice(-10).toUpperCase()}</div>
                        <div class="muted"><strong>Date:</strong> ${new Date(order.createdAt).toLocaleDateString('en-IN')}</div>
                    </div>
                </div>
                <div class="grid">
                    <div class="card">
                        <h3>Billed To</h3>
                        <div style="font-size: 18px; font-weight: 700; margin-bottom: 4px;">${customerName}</div>
                        <div style="font-size: 16px; font-weight: 700; color: #b45309; margin-bottom: 4px;">${customerPhone}</div>
                        ${order.user?.email ? `<div class="muted">${order.user.email}</div>` : ''}
                    </div>
                    <div class="card">
                        <h3>Fulfillment</h3>
                        <div class="pickup-box">
                            <div class="pickup-title">🏪 Store Pickup</div>
                            <div style="font-size: 15px; font-weight: 700; color: #111827;">${INVOICE_ACCOUNT_DETAILS.fromName}</div>
                            <div style="font-size: 13px; color: #4b5563; margin-top: 4px;">${INVOICE_ACCOUNT_DETAILS.fromAddress1}</div>
                            <div style="font-size: 13px; color: #4b5563;">${INVOICE_ACCOUNT_DETAILS.fromAddress2}</div>
                            <div style="font-size: 13px; font-weight: 700; color: #16a34a; margin-top: 8px;">FREE STORE PICKUP • ${totalUnits} Unit${totalUnits !== 1 ? 's' : ''}</div>
                        </div>
                    </div>
                </div>
                <div class="invoice-panels">
                    <div class="invoice-panel">
                        <div class="invoice-panel-title">Account Details</div>
                        <div class="invoice-line"><strong>A/C:</strong> ${INVOICE_ACCOUNT_DETAILS.accountNumber}</div>
                        <div class="invoice-line"><strong>Customer ID:</strong> ${INVOICE_ACCOUNT_DETAILS.customerId}</div>
                    </div>
                    <div class="invoice-panel">
                        <div class="invoice-panel-title">From</div>
                        <div class="invoice-line"><strong>${INVOICE_ACCOUNT_DETAILS.fromName}</strong></div>
                        <div class="invoice-line">${INVOICE_ACCOUNT_DETAILS.fromAddress1}</div>
                        <div class="invoice-line">${INVOICE_ACCOUNT_DETAILS.fromAddress2}</div>
                        <div class="invoice-line"><strong>Cell:</strong> ${INVOICE_ACCOUNT_DETAILS.fromPhone}</div>
                    </div>
                </div>
                <table>
                    <thead>
                        <tr>
                            <th style="width: 40px;">#</th>
                            <th>Description</th>
                            <th style="width: 60px;">Qty</th>
                            <th style="width: 120px;">Unit Price</th>
                            <th style="width: 120px;">Amount</th>
                        </tr>
                    </thead>
                    <tbody>${itemsHtml}</tbody>
                </table>
                <div class="total-box">
                    <div class="total-row"><span>Product Total (MRP)</span><span>₹${itemsPrice.toLocaleString('en-IN')}</span></div>
                    <div class="total-row"><span>Subtotal</span><span>₹${subtotal.toLocaleString('en-IN')}</span></div>
                    <div class="total-row discount"><span>Discount</span><span>- ₹${discountAmount.toLocaleString('en-IN')}</span></div>
                    ${taxPrice > 0 ? `<div class="total-row"><span>Estimated GST/Tax</span><span>₹${taxPrice.toLocaleString('en-IN')}</span></div>` : ''}
                    <div class="total-row delivery"><span>Pickup Fee</span><span>₹${shippingPrice.toLocaleString('en-IN')}</span></div>
                    <div class="total-row final"><span>Grand Total</span><span>₹${totalPrice.toLocaleString('en-IN')}</span></div>
                </div>
                <div style="margin-top: 80px; text-align: center; border-top: 1px solid #f3f4f6; padding-top: 24px;">
                    <p class="muted">Thank you for your store pickup! Please bring this invoice when collecting your order.<br/>Sri Vinayaka Collections • srivinayakacollections.com</p>
                </div>
            </body>
            </html>
        `;
    };

    const openInvoice = async (order, download = false) => {
        if (download) {
            try {
                const response = await API.get(`/api/orders/${order._id}/invoice.pdf`, {
                    responseType: 'blob',
                });
                const blob = new Blob([response.data], { type: 'application/pdf' });
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = `invoice-${order._id}.pdf`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                setTimeout(() => URL.revokeObjectURL(url), 1000);
                return;
            } catch (error) {
                console.error(error);
                alert('Failed to download invoice PDF');
                return;
            }
        }
        const html = buildInvoiceHtml(order);
        const blob = new Blob([html], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        window.open(url, '_blank', 'noopener,noreferrer');
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    };

    useEffect(() => {
        loadBookings();
    }, [currentPage, searchTerm]);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm]);

    const paginationPages = getPaginationPages(currentPage, totalPages);

    return (
        <div className="p-6">
            <div className="mb-8 overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-[0_18px_60px_rgba(15,23,42,0.06)]">
                <div className="grid gap-6 border-b border-slate-100 bg-[linear-gradient(135deg,#fff_0%,#fff8f1_52%,#fff_100%)] px-8 py-8 lg:grid-cols-[minmax(280px,1fr)_minmax(420px,1fr)]">
                    <div>
                        <span className="inline-flex rounded-full bg-amber-100 px-3 py-1 text-[10px] font-black uppercase tracking-[0.28em] text-amber-800">
                            Pickup Desk
                        </span>
                        <h1 className="mt-4 max-w-md text-4xl font-black leading-[1.02] tracking-[-0.04em] text-slate-950">
                            Store Bookings
                        </h1>
                        <p className="mt-3 max-w-lg text-sm font-medium leading-6 text-slate-500">
                            Orders selected for store pickup are listed here with the logged-in customer details captured during checkout.
                        </p>
                        <div className="mt-6 grid gap-3 sm:grid-cols-2">
                            <div className="rounded-2xl border border-amber-100 bg-white/90 px-4 py-3 shadow-sm">
                                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Pickup Bookings</p>
                                <p className="mt-2 text-2xl font-black text-slate-950">{totalOrders}</p>
                            </div>
                            <div className="rounded-2xl border border-emerald-100 bg-white/90 px-4 py-3 shadow-sm">
                                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Paid Pickups</p>
                                <p className="mt-2 text-2xl font-black text-emerald-700">{orders.filter((order) => order.isPaid).length}</p>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-[1.75rem] border border-amber-100/80 bg-white/85 p-5 shadow-sm backdrop-blur">
                        <div className="flex gap-4">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-950 text-white">
                                <Store size={22} />
                            </div>
                            <div>
                                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-amber-700">Pickup Store</p>
                                <p className="mt-2 font-black text-slate-950">{STORE_DETAILS.name}</p>
                                <p className="mt-1 text-sm leading-6 text-slate-500">
                                    {STORE_DETAILS.address}, {STORE_DETAILS.city}, {STORE_DETAILS.state} - {STORE_DETAILS.postalCode}
                                </p>
                                <p className="mt-2 text-sm font-bold text-amber-900">Phone: {STORE_DETAILS.phone}</p>
                            </div>
                        </div>

                        <div className="mt-5">
                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Search Store Bookings</label>
                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Order ID, phone, city..."
                                className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-900 outline-none transition focus:border-amber-400 focus:bg-white focus:ring-2 focus:ring-amber-100"
                            />
                        </div>
                    </div>
                </div>
            </div>

            <div className="overflow-x-auto rounded-lg border bg-white shadow">
                {loading ? (
                    <div className="p-8 text-gray-500">Loading store bookings...</div>
                ) : orders.length === 0 ? (
                    <div className="p-8 text-gray-500">No store pickup bookings found.</div>
                ) : (
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs uppercase text-gray-500">S.No</th>
                                <th className="px-6 py-3 text-left text-xs uppercase text-gray-500">Order</th>
                                <th className="px-6 py-3 text-left text-xs uppercase text-gray-500">Fulfillment</th>
                                <th className="px-6 py-3 text-left text-xs uppercase text-gray-500">Customer</th>
                                <th className="px-6 py-3 text-left text-xs uppercase text-gray-500">Phone</th>
                                <th className="px-6 py-3 text-left text-xs uppercase text-gray-500">Email</th>
                                <th className="px-6 py-3 text-left text-xs uppercase text-gray-500">Date</th>
                                <th className="px-6 py-3 text-left text-xs uppercase text-gray-500">Total</th>
                                <th className="px-6 py-3 text-left text-xs uppercase text-gray-500">Payment</th>
                                <th className="px-6 py-3 text-left text-xs uppercase text-gray-500">Status</th>
                                <th className="px-6 py-3 text-right text-xs uppercase text-gray-500">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {orders.map((order, index) => {
                                const { date, time } = formatDateTime(order.createdAt);
                                return (
                                    <tr key={order._id}>
                                        <td className="px-6 py-4 text-sm text-gray-600">{(currentPage - 1) * ordersPerPage + index + 1}</td>
                                        <td className="px-6 py-4 text-sm font-bold">{formatOrderId(order._id)}</td>
                                        <td className="px-6 py-4 text-sm">
                                            <span className="inline-flex whitespace-nowrap rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-amber-800">
                                                {order.shippingMethod || 'Store Pickup'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm">{order.user?.name || 'Guest'}</td>
                                        <td className="px-6 py-4 text-sm font-medium text-gray-600">{order.shippingAddress?.phone || order.user?.phone || 'N/A'}</td>
                                        <td className="px-6 py-4 text-sm text-gray-600">{order.user?.email || 'N/A'}</td>
                                        <td className="px-6 py-4 text-sm">
                                            <div className="flex flex-col leading-tight">
                                                <span className="font-medium text-slate-900">{date}</span>
                                                <span className="mt-1 text-[11px] uppercase tracking-wider text-slate-400">{time}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm font-semibold">{money(order.totalPrice)}</td>
                                        <td className="px-6 py-4 text-sm">
                                            {order.isPaid ? (
                                                <span className="inline-flex items-center font-bold text-green-600">
                                                    <CheckCircle size={14} className="mr-1" /> Paid
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center font-bold text-red-600">
                                                    <XCircle size={14} className="mr-1" /> Unpaid
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-sm">
                                            <span className={`rounded-full px-2 py-1 text-xs font-semibold ${statusColors[normalizeOrderStatus(order.orderStatus)] || 'bg-gray-100 text-gray-800'}`}>
                                                {normalizeOrderStatus(order.orderStatus)}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button onClick={() => setSelectedOrder(order)} className="inline-flex items-center text-amber-600">
                                                <Eye size={16} className="mr-1" /> View
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
            </div>

            {!loading && totalOrders > 0 && (
                <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm md:flex-row md:items-center md:justify-between">
                    <p className="text-sm font-medium text-slate-500">
                        Showing {(currentPage - 1) * ordersPerPage + 1} to {Math.min(currentPage * ordersPerPage, totalOrders)} of {totalOrders} store bookings
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            onClick={() => setCurrentPage(1)}
                            disabled={currentPage === 1}
                            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-black uppercase tracking-[0.18em] text-slate-600 transition hover:border-amber-300 hover:text-amber-900 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            First
                        </button>
                        <button
                            onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                            disabled={currentPage === 1}
                            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-black uppercase tracking-[0.18em] text-slate-600 transition hover:border-amber-300 hover:text-amber-900 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Previous
                        </button>
                        {paginationPages.map((page) => (
                            typeof page === 'string' ? (
                                <span key={page} className="px-2 text-sm font-black text-slate-400">...</span>
                            ) : (
                                <button
                                    key={page}
                                    onClick={() => setCurrentPage(page)}
                                    className={`min-w-[42px] rounded-xl px-3 py-2 text-sm font-black transition ${
                                        currentPage === page
                                            ? 'bg-amber-950 text-white'
                                            : 'border border-slate-200 text-slate-600 hover:border-amber-300 hover:text-amber-900'
                                    }`}
                                >
                                    {page}
                                </button>
                            )
                        ))}
                        <button
                            onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
                            disabled={currentPage === totalPages}
                            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-black uppercase tracking-[0.18em] text-slate-600 transition hover:border-amber-300 hover:text-amber-900 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Next
                        </button>
                        <button
                            onClick={() => setCurrentPage(totalPages)}
                            disabled={currentPage === totalPages}
                            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-black uppercase tracking-[0.18em] text-slate-600 transition hover:border-amber-300 hover:text-amber-900 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Last
                        </button>
                    </div>
                </div>
            )}

            {selectedOrder && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-6">
                        <div className="mb-4 flex items-start justify-between gap-4">
                            <div>
                                <h2 className="text-xl font-bold">Store Booking Details</h2>
                                <p className="mt-1 text-sm font-bold text-amber-800">#{formatOrderId(selectedOrder._id)}</p>
                                <div className="mt-2 flex gap-2">
                                    <span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${statusColors[normalizeOrderStatus(selectedOrder.orderStatus)] || 'bg-gray-100 text-gray-800'}`}>
                                        {normalizeOrderStatus(selectedOrder.orderStatus)}
                                    </span>
                                    <span className="inline-flex rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-black uppercase tracking-wider text-amber-800">
                                        Fulfillment: {selectedOrder.shippingMethod || 'Store Pickup'}
                                    </span>
                                </div>
                            </div>
                            <button onClick={() => setSelectedOrder(null)} className="text-gray-500">Close</button>
                        </div>

                        <div className="mb-6 grid grid-cols-1 gap-6 md:grid-cols-2">
                            <div>
                                <p className="mb-1 text-sm text-gray-500">Customer & Destination</p>
                                <p className="font-medium">{selectedOrder.user?.name || 'Guest'}</p>
                                <p className="text-sm font-bold text-amber-800">{selectedOrder.shippingAddress?.phone || selectedOrder.user?.phone || 'No phone'}</p>
                                <p className="text-sm text-gray-600">{selectedOrder.user?.email || 'No email'}</p>
                                {selectedOrder.shippingAddress?.address && (
                                    <div className="mt-2 border-t border-gray-100 pt-2">
                                        <p className="text-xs font-medium text-slate-700">{selectedOrder.shippingAddress.address}</p>
                                        <p className="text-xs text-slate-600">{selectedOrder.shippingAddress.city || ''} {selectedOrder.shippingAddress.postalCode || ''}</p>
                                    </div>
                                )}
                            </div>
                            <div>
                                <p className="mb-1 text-[10px] font-black uppercase tracking-widest text-gray-400">Pickup Store Origin</p>
                                <p className="font-medium">{STORE_DETAILS.name}</p>
                                <p className="text-sm text-gray-600">{STORE_DETAILS.address}</p>
                                <p className="text-sm text-gray-600">{STORE_DETAILS.city}, {STORE_DETAILS.state} - {STORE_DETAILS.postalCode}</p>
                                <p className="mt-1 text-sm text-gray-600">Phone: {STORE_DETAILS.phone}</p>
                                <p className="mt-2 text-sm font-semibold text-amber-900">
                                    {selectedOrder.shippingMethod === 'Delivery By Rapido' || /rapido/i.test(selectedOrder.shippingMethod || '')
                                        ? "Order will be collected by Rapido and delivered to customer's destination."
                                        : "No delivery fee charged"}
                                </p>
                            </div>
                        </div>

                        <div className="mb-6">
                            <p className="mb-2 font-medium">Items</p>
                            <div className="space-y-3">
                                {(selectedOrder.orderItems || []).map((item, index) => (
                                    <div key={`${item.product}-${index}`} className="flex justify-between gap-4 text-sm">
                                        <div className="flex flex-1 items-start gap-3">
                                            {(item.variant?.imageUrl || item.image) && (
                                                <img
                                                    src={item.variant?.imageUrl || item.image}
                                                    alt={item.name}
                                                    className="h-12 w-12 shrink-0 rounded-xl border border-gray-200 object-cover"
                                                />
                                            )}
                                            <div>
                                                <div className="font-medium text-slate-900">{item.name} x {item.qty}</div>
                                                {(item.variant?.color || item.variant?.size || item.variant?.sku) && (
                                                    <div className="mt-1 text-[11px] uppercase tracking-widest text-gray-500">
                                                        {[item.variant?.color ? `Color: ${item.variant.color}` : '', item.variant?.size ? `Size: ${item.variant.size}` : '', item.variant?.sku ? `SKU: ${item.variant.sku}` : ''].filter(Boolean).join(' | ')}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                        <span className="whitespace-nowrap">{money(Number(item.price || 0) * Number(item.qty || 0))}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 mb-6">
                            <div className="flex justify-between text-sm">
                                <span className="font-bold text-slate-500">Payment</span>
                                <span className="font-black text-slate-950">{selectedOrder.paymentMethod || 'Online'} - {selectedOrder.isPaid ? 'Paid' : 'Unpaid'}</span>
                            </div>
                            <div className="mt-3 flex justify-between border-t border-slate-200 pt-3 text-sm">
                                <span className="font-bold text-slate-500">Total</span>
                                <span className="font-black text-amber-900">{money(selectedOrder.totalPrice)}</span>
                            </div>
                        </div>

                        <div className="mb-3 border-t pt-4">
                            <p className="text-sm text-gray-500">Update Status</p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                            {ACTIVE_BOOKING_STATUSES.map((status) => (
                                <button
                                    key={status}
                                    onClick={() => updateStatus(status)}
                                    className={`border rounded py-2 text-xs hover:bg-gray-50 ${
                                        normalizeOrderStatus(selectedOrder.orderStatus) === status
                                            ? 'bg-amber-950 text-white border-amber-950'
                                            : 'border-gray-200 text-gray-700'
                                    }`}
                                >
                                    {status}
                                </button>
                            ))}
                        </div>
                        <div className="mt-5 border-t pt-4">
                            <p className="mb-3 text-sm text-gray-500">Invoice</p>
                            <div className="flex flex-wrap gap-3">
                                <button
                                    onClick={() => openInvoice(selectedOrder)}
                                    className="rounded-lg bg-amber-950 px-4 py-2 text-sm font-semibold text-white hover:bg-black"
                                >
                                    View Invoice
                                </button>
                                <button
                                    onClick={() => openInvoice(selectedOrder, true)}
                                    className="rounded-lg border border-amber-950 px-4 py-2 text-sm font-semibold text-amber-950 hover:bg-amber-50"
                                >
                                    Download Invoice
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default StoreBookings;
