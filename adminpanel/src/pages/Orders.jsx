import React, { useEffect, useState } from 'react';
import API from '../api';
import { Eye, CheckCircle, XCircle } from 'lucide-react';

const ACTIVE_ORDER_STATUSES = ['New Order Recieved', 'Order Packed', 'Shipped', 'Out for Delivery', 'Delivered'];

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

const money = (value) => `Rs. ${Number(value || 0).toLocaleString('en-IN')}`;
const formatOrderId = (id) => (id || '').toString().slice(0, 10).toUpperCase();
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
const csvCell = (value, forceText = false) => {
    const safe = String(value ?? '').replace(/"/g, '""');
    return forceText ? `="${safe}"` : `"${safe}"`;
};
const INVOICE_ACCOUNT_DETAILS = {
    accountNumber: 'NO2311',
    customerId: '4002069569',
    fromName: 'SRI VINAYAKA COLLECTIONS',
    fromAddress1: 'H.No 6-4-469/1, Krishna Nagar Colony, Beside Axis Bank Lane, Musheerabad',
    fromAddress2: 'Hyderbad-500080, Telangana',
    fromPhone: '9392239145',
};

const isStorePickupOrder = (order) => {
    const method = order?.shippingMethod || '';
    return method === 'Store Pickup' || method === 'Delivery By Rapido' || /rapido/i.test(method);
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

const Orders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [statusFilter, setStatusFilter] = useState('All');
    const [searchTerm, setSearchTerm] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const ordersPerPage = 10;

    const [totalOrders, setTotalOrders] = useState(0);
    const [globalStats, setGlobalStats] = useState({ paidCount: 0, newCount: 0, packedCount: 0 });

    const loadOrders = async () => {
        setLoading(true);
        try {
            let url = `/api/orders?fulfillment=delivery&page=${currentPage}&limit=${ordersPerPage}&search=${encodeURIComponent(searchTerm)}`;
            if (statusFilter !== 'All') url += `&status=${encodeURIComponent(statusFilter)}`;
            if (startDate) url += `&startDate=${startDate}`;
            if (endDate) url += `&endDate=${endDate}`;

            const { data } = await API.get(url);
            if (data.orders) {
                const deliveryOrders = data.orders.filter((order) => !isStorePickupOrder(order));
                setOrders(deliveryOrders);
                setTotalPages(data.pages || 1);
                setTotalOrders(data.total || deliveryOrders.length);
                setGlobalStats({
                    paidCount: data.paidCount || 0,
                    newCount: data.newCount || 0,
                    packedCount: data.packedCount || 0
                });
            } else {
                setOrders(Array.isArray(data) ? data.filter((order) => !isStorePickupOrder(order)) : []);
                setTotalPages(1);
            }
        } finally {
            setLoading(false);
        }
    };

    const handleExport = async () => {
        try {
            const { data } = await API.get(`/api/orders/export?fulfillment=delivery&startDate=${startDate}&endDate=${endDate}`);
            
            const deliveryOrders = Array.isArray(data) ? data.filter((order) => !isStorePickupOrder(order)) : [];

            if (deliveryOrders.length === 0) {
                alert('No orders found for this duration');
                return;
            }

            // Convert to CSV
            const headers = ['Order ID', 'Customer', 'Email', 'Phone', 'Address', 'Date', 'Total Amount', 'Paid Amount', 'Payment Method', 'Payment Status', 'Order Status'];
            const rows = deliveryOrders.map(o => [
                formatOrderId(o._id),
                o.user?.name || 'Guest',
                o.user?.email || 'N/A',
                { value: o.user?.phone || o.shippingAddress?.phone || 'N/A', forceText: true },
                o.shippingAddress?.address || 'N/A',
                new Date(o.createdAt).toLocaleDateString('en-IN'),
                o.totalPrice,
                o.isPaid ? o.totalPrice : 0,
                o.paymentMethod || 'Online',
                o.isPaid ? 'Paid' : 'Unpaid',
                normalizeOrderStatus(o.orderStatus)
            ]);

            const csvContent = [headers, ...rows]
                .map((row) => row.map((cell) => (
                    typeof cell === 'object' && cell !== null
                        ? csvCell(cell.value, cell.forceText)
                        : csvCell(cell)
                )).join(','))
                .join('\n');
            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.setAttribute("href", url);
            link.setAttribute("download", `orders_export_${startDate || 'all'}_to_${endDate || 'all'}.csv`);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (error) {
            console.error(error);
            alert('Export failed');
        }
    };

    const updateStatus = async (status) => {
        if (!selectedOrder) return;
        const statusToSend = status === 'New Order Recieved' ? 'Order Confirmed' : status;
        await API.put(`/api/orders/${selectedOrder._id}/status`, { orderStatus: statusToSend });
        setSelectedOrder(null);
        await loadOrders();
    };

    const markAsPaid = async () => {
        if (!selectedOrder || !window.confirm('Mark this order as paid?')) return;
        try {
            await API.put(`/api/orders/${selectedOrder._id}/pay`, {
                id: 'MANUAL',
                status: 'success',
                update_time: new Date().toISOString()
            });
            setSelectedOrder(null);
            await loadOrders();
        } catch (error) {
            alert('Failed to update payment status');
        }
    };

    useEffect(() => {
        loadOrders();
    }, [currentPage, searchTerm, statusFilter, startDate, endDate]);

    useEffect(() => {
        setCurrentPage(1);
    }, [statusFilter, searchTerm, startDate, endDate]);

    const paginatedOrders = orders; // Now using server-side pagination
    const filteredOrdersCount = totalOrders; // For display purposes
    const paginationPages = getPaginationPages(currentPage, totalPages);

    const buildInvoiceHtml = (order) => {
        const customerName = order.user?.name || 'Guest';
        const customerEmail = order.user?.email || 'No email';
        const customerPhone = order.shippingAddress?.phone || order.user?.phone || 'No phone';
        const shippingAddress = [
            order.shippingAddress?.address,
            order.shippingAddress?.city,
            order.shippingAddress?.postalCode,
        ].filter(Boolean).join(', ');
        const shippingState = order.shippingAddress?.state || order.shippingAddress?.country || 'India';

        const orderItems = order.orderItems || [];
        const totalUnits = orderItems.reduce((sum, item) => sum + (Number(item.qty || 0)), 0);
        
        const itemsPrice = Number(order.itemsPrice || 0);
        const discountAmount = Number(order.discountAmount || 0);
        const taxPrice = Number(order.taxPrice || 0);
        const shippingPrice = Number(order.shippingPrice || 0);
        const subtotal = itemsPrice - discountAmount;
        const totalPrice = Number(order.totalPrice || (subtotal + taxPrice + shippingPrice));
        const shippingRate = totalUnits > 0 ? Math.round(shippingPrice / totalUnits) : shippingPrice;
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
                                    ${[
                                        item.variant?.color ? `Color: ${item.variant.color}` : '',
                                        item.variant?.size ? `Size: ${item.variant.size}` : '',
                                        item.variant?.sku ? `SKU: ${item.variant.sku}` : '',
                                    ].filter(Boolean).join(' | ')}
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
                    
                    .protocol-box { margin-top: 16px; padding: 20px; background: #fff; border: 1px solid #f3f4f6; border-radius: 20px; }
                    .protocol-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
                    .protocol-item label { display: block; font-size: 10px; font-weight: 800; color: #9ca3af; text-transform: uppercase; margin-bottom: 4px; }
                    .protocol-item value { display: block; font-size: 16px; font-weight: 700; color: #111827; }
                    .protocol-rate { margin-top: 12px; font-size: 14px; font-weight: 700; color: #111827; font-style: italic; }
                    .protocol-eta { font-size: 11px; font-weight: 700; color: #9ca3af; text-transform: uppercase; margin-top: 4px; }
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
                        <div class="muted">Tax Invoice / Bill of Supply</div>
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
                        <h3>Shipping Details</h3>
                        <div style="font-size: 14px; font-weight: 500; color: #111827;">${shippingAddress}</div>
                        
                        <div class="protocol-box">
                            <div class="protocol-grid">
                                <div class="protocol-item">
                                    <label>Quantity</label>
                                    <value>${totalUnits} Units</value>
                                </div>
                                <div class="protocol-item">
                                    <label>State</label>
                                    <value>${shippingState}</value>
                                </div>
                            </div>
                            <div class="protocol-rate">rate: ₹${shippingRate} /item</div>
                            <div class="protocol-eta">8-12 Working Days Delivery</div>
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
                    <div class="total-row"><span>Discount</span><span>- ₹${discountAmount.toLocaleString('en-IN')}</span></div>
                    ${taxPrice > 0 ? `<div class="total-row"><span>Estimated GST/Tax</span><span>₹${taxPrice.toLocaleString('en-IN')}</span></div>` : ''}
                    <div class="total-row delivery"><span>Delivery Fee</span><span>₹${shippingPrice.toLocaleString('en-IN')}</span></div>
                    <div class="total-row final"><span>Grand Total</span><span>₹${totalPrice.toLocaleString('en-IN')}</span></div>
                </div>

                <div style="margin-top: 80px; text-align: center; border-top: 1px solid #f3f4f6; padding-top: 24px;">
                    <p class="muted">Thank you for shopping with Sri Vinayaka Collections!<br/>Visit us again at srivinayakacollections.com</p>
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

    return (
        <div className="p-6">
            <div className="mb-8 overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-[0_18px_60px_rgba(15,23,42,0.06)]">
                <div className="grid gap-6 border-b border-slate-100 bg-[linear-gradient(135deg,#fff_0%,#fff8f1_52%,#fff_100%)] px-8 py-8 lg:grid-cols-[minmax(280px,1fr)_minmax(520px,1.35fr)]">
                    <div className="flex flex-col justify-between gap-6">
                        <div>
                            <span className="inline-flex rounded-full bg-amber-100 px-3 py-1 text-[10px] font-black uppercase tracking-[0.28em] text-amber-800">
                                Order Desk
                            </span>
                            <h1 className="mt-4 max-w-md text-4xl font-black leading-[1.02] tracking-[-0.04em] text-slate-950">
                                Order Management
                            </h1>
                            <p className="mt-3 max-w-md text-sm font-medium leading-6 text-slate-500">
                                Track incoming orders, filter by stage, and export the exact range you need without scanning the full table.
                            </p>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                            <div className="rounded-2xl border border-amber-100 bg-white/90 px-4 py-3 shadow-sm">
                                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Visible Orders</p>
                                <p className="mt-2 text-2xl font-black text-slate-950">{totalOrders}</p>
                            </div>
                            <div className="rounded-2xl border border-blue-100 bg-white/90 px-4 py-3 shadow-sm">
                                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Packed</p>
                                <p className="mt-2 text-2xl font-black text-blue-700">{globalStats.packedCount}</p>
                            </div>
                            <div className="rounded-2xl border border-emerald-100 bg-white/90 px-4 py-3 shadow-sm">
                                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Paid</p>
                                <p className="mt-2 text-2xl font-black text-emerald-700">{globalStats.paidCount}</p>
                            </div>
                            <div className="rounded-2xl border border-yellow-100 bg-white/90 px-4 py-3 shadow-sm">
                                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">New Orders</p>
                                <p className="mt-2 text-2xl font-black text-amber-700">{globalStats.newCount}</p>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-[1.75rem] border border-amber-100/80 bg-white/85 p-5 shadow-sm backdrop-blur">
                        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_220px]">
                            <div className="flex flex-col gap-1.5">
                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Search Orders</label>
                                <input
                                    type="text"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    placeholder="Order ID, customer, phone..."
                                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-900 outline-none transition focus:border-amber-400 focus:bg-white focus:ring-2 focus:ring-amber-100"
                                />
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">View Status</label>
                                <select
                                    value={statusFilter}
                                    onChange={(e) => setStatusFilter(e.target.value)}
                                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-bold text-slate-900 outline-none transition focus:border-amber-400 focus:bg-white focus:ring-2 focus:ring-amber-100"
                                >
                                    <option value="All">All Statuses</option>
                                    {ACTIVE_ORDER_STATUSES.map(status => (
                                        <option key={status} value={status}>{status}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_220px]">
                            <div className="flex flex-col gap-1.5">
                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-amber-700">Duration From</label>
                                <input
                                    type="date"
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    className="rounded-2xl border border-amber-200 bg-white px-4 py-3 text-sm font-bold text-slate-900 outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
                                />
                            </div>
                            <div className="flex flex-col gap-1.5">
                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-amber-700">To Date</label>
                                <input
                                    type="date"
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    className="rounded-2xl border border-amber-200 bg-white px-4 py-3 text-sm font-bold text-slate-900 outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
                                />
                            </div>
                            <button
                                onClick={handleExport}
                                className="mt-auto h-[50px] rounded-2xl bg-amber-950 px-6 text-xs font-black uppercase tracking-[0.2em] text-white transition hover:bg-black active:scale-[0.98]"
                            >
                                Export CSV
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            <div className="bg-white rounded-lg shadow border overflow-x-auto">
                {loading ? (
                    <div className="p-8 text-gray-500">Loading orders...</div>
                ) : (
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase">S.No</th>
                                <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase">Order</th>
                                <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase">Customer</th>
                                <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase">Phone</th>
                                <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase">Date</th>
                                <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase">Total</th>
                                <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase">Amount Paid</th>
                                <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase">Payment</th>
                                <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase">Status</th>
                                <th className="px-6 py-3 text-right text-xs text-gray-500 uppercase">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {paginatedOrders.map((order, index) => (
                                <tr key={order._id}>
                                    <td className="px-6 py-4 text-sm text-gray-600">{(currentPage - 1) * ordersPerPage + index + 1}</td>
                                    <td className="px-6 py-4 text-sm">{order._id.slice(0, 10).toUpperCase()}</td>
                                    <td className="px-6 py-4 text-sm">{order.user?.name || 'Guest'}</td>
                                    <td className="px-6 py-4 text-sm font-medium text-gray-600">
                                        {order.shippingAddress?.phone || order.user?.phone || 'N/A'}
                                    </td>
                                    <td className="px-6 py-4 text-sm">
                                        {(() => {
                                            const { date, time } = formatOrderDateTime(order.createdAt);
                                            return (
                                                <div className="flex flex-col leading-tight">
                                                    <span className="font-medium text-slate-900">{date}</span>
                                                    <span className="mt-1 text-[11px] uppercase tracking-wider text-slate-400">{time}</span>
                                                </div>
                                            );
                                        })()}
                                    </td>
                                    <td className="px-6 py-4 text-sm font-semibold">Rs. {Number(order.totalPrice || 0).toLocaleString('en-IN')}</td>
                                    <td className="px-6 py-4 text-sm font-bold text-emerald-600">
                                        {order.isPaid ? money(order.totalPrice) : 'Rs. 0'}
                                    </td>
                                    <td className="px-6 py-4 text-sm">
                                        <div className="flex flex-col">
                                            {order.isPaid ? (
                                                <span className="inline-flex items-center text-green-600 font-medium font-bold">
                                                    <CheckCircle size={14} className="mr-1" /> Paid
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center text-red-600 font-medium font-bold">
                                                    <XCircle size={14} className="mr-1" /> Unpaid
                                                </span>
                                            )}
                                            <span className="text-[10px] text-gray-400 mt-1 uppercase tracking-wider font-black">
                                                {order.paymentMethod || 'Online'}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-sm">
                                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${statusColors[normalizeOrderStatus(order.orderStatus)] || 'bg-gray-100 text-gray-800'}`}>
                                            {normalizeOrderStatus(order.orderStatus)}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button onClick={() => setSelectedOrder(order)} className="inline-flex items-center text-amber-600">
                                            <Eye size={16} className="mr-1" /> View
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {!loading && totalOrders > 0 && (
                <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm md:flex-row md:items-center md:justify-between">
                    <p className="text-sm font-medium text-slate-500">
                        Showing {(currentPage - 1) * ordersPerPage + 1} to {Math.min(currentPage * ordersPerPage, totalOrders)} of {totalOrders} orders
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
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl w-full max-w-2xl p-6">
                        <div className="flex justify-between items-center mb-4">
                            <div>
                                <h2 className="text-xl font-bold">Order Details</h2>
                                <div className="mt-2">
                                    <span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${statusColors[normalizeOrderStatus(selectedOrder.orderStatus)] || 'bg-gray-100 text-gray-800'}`}>
                                        {normalizeOrderStatus(selectedOrder.orderStatus)}
                                    </span>
                                    {isStorePickupOrder(selectedOrder) && (
                                        <span className="ml-2 inline-flex rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-black uppercase tracking-wider text-amber-800">
                                            Store Pickup
                                        </span>
                                    )}
                                </div>
                            </div>
                            <button onClick={() => setSelectedOrder(null)} className="text-gray-500">Close</button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                            <div>
                                <p className="text-sm text-gray-500 mb-1">Customer</p>
                                <p className="font-medium">{selectedOrder.user?.name || 'Guest'}</p>
                                <p className="text-sm text-amber-800 font-bold">
                                    {selectedOrder.shippingAddress?.phone || selectedOrder.user?.phone || 'No phone'}
                                </p>
                                {selectedOrder.user?.email ? (
                                    <p className="text-sm text-gray-600">{selectedOrder.user.email}</p>
                                ) : null}
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 mb-1 text-[10px] uppercase font-black tracking-widest">Fulfillment</p>
                                {isStorePickupOrder(selectedOrder) ? (
                                    <div className="rounded-2xl border border-amber-100 bg-amber-50/70 p-3">
                                        <p className="text-sm font-black text-amber-950">Delivery By Rapido</p>
                                        <p className="mt-2 text-xs uppercase font-black text-slate-400">Destination Address</p>
                                        <p className="text-sm text-slate-700">{selectedOrder.shippingAddress?.address || 'N/A'}</p>
                                        <p className="text-sm text-slate-600">{selectedOrder.shippingAddress?.city || ''} {selectedOrder.shippingAddress?.postalCode || ''}</p>
                                        
                                        <p className="mt-2 text-xs uppercase font-black text-slate-400">Pickup Store Origin</p>
                                        <p className="text-sm text-slate-700">{INVOICE_ACCOUNT_DETAILS.fromName}</p>
                                        <p className="text-sm text-slate-600">{INVOICE_ACCOUNT_DETAILS.fromAddress1}</p>
                                        <p className="text-sm text-slate-600">{INVOICE_ACCOUNT_DETAILS.fromAddress2}</p>
                                        <p className="mt-2 text-sm font-semibold text-amber-900">Order will be collected by Rapido and delivered to customer's destination.</p>
                                    </div>
                                ) : (
                                    <>
                                        <p className="text-sm">{selectedOrder.shippingAddress?.address || 'N/A'}</p>
                                        <p className="text-sm">{selectedOrder.shippingAddress?.city || ''} {selectedOrder.shippingAddress?.postalCode || ''}</p>
                                    </>
                                )}
                                {selectedOrder.shippingMethod && (
                                    <p className="mt-2 text-sm font-semibold text-amber-900 border-t pt-1">
                                        Method: {selectedOrder.shippingMethod} ({money(selectedOrder.shippingPrice)})
                                    </p>
                                )}
                                <div className="mt-4 pt-3 border-t">
                                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Payment</p>
                                    <div className="flex items-center justify-between">
                                        <p className="font-bold text-slate-900">{selectedOrder.paymentMethod || 'Online'} - {selectedOrder.isPaid ? 'Paid' : 'Unpaid'}</p>
                                        {!selectedOrder.isPaid && (
                                            <button 
                                                onClick={markAsPaid}
                                                className="text-[10px] font-black uppercase tracking-widest text-amber-700 hover:text-amber-900 bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-100 transition-colors"
                                            >
                                                Mark as Paid
                                            </button>
                                        )}
                                    </div>
                                    {selectedOrder.paymentResult?.id && (
                                        <p className="mt-2 text-[11px] font-mono text-gray-500 break-all">
                                            Transaction ID: {selectedOrder.paymentResult.id}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                        <div className="mb-6">
                            <p className="font-medium mb-2">Items</p>
                            <div className="space-y-2">
                                {(selectedOrder.orderItems || []).map((item, idx) => (
                                    <div key={idx} className="flex justify-between gap-4 text-sm">
                                <div className="flex-1 flex items-start gap-3">
                                            {(item.variant?.imageUrl || item.image) && (
                                                <img
                                                    src={item.variant?.imageUrl || item.image}
                                                    alt={item.name}
                                                    className="h-12 w-12 rounded-xl border border-gray-200 object-cover shrink-0"
                                                />
                                            )}
                                            <div className="min-w-0">
                                                <div className="font-medium text-slate-900">
                                                    {item.name} x {item.qty}
                                                </div>
                                                {(item.variant?.color || item.variant?.size || item.variant?.sku) && (
                                                    <div className="mt-1 text-[11px] uppercase tracking-widest text-gray-500">
                                                        {item.variant?.color && <span>Color: {item.variant.color}</span>}
                                                        {item.variant?.color && item.variant?.size && <span className="mx-2">•</span>}
                                                        {item.variant?.size && <span>Size: {item.variant.size}</span>}
                                                        {item.variant?.sku && <span className="ml-2">• SKU: {item.variant.sku}</span>}
                                                    </div>
                                                )}
                                                {(item.hasFallPico || item.hasUnderskirt) && (
                                                    <div className="mt-1 text-[11px] uppercase tracking-widest text-amber-700">
                                                        {[item.hasFallPico ? 'Fall Pico' : null, item.hasUnderskirt ? 'Underskirt' : null].filter(Boolean).join(' | ')}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                        <span className="whitespace-nowrap">{money(Number(item.price || 0) * Number(item.qty || 0))}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="mb-3">
                            <p className="text-sm text-gray-500">Update Status</p>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                            {ACTIVE_ORDER_STATUSES.map((status) => (
                                <button key={status} onClick={() => updateStatus(status)} className="border rounded py-2 text-xs hover:bg-gray-50">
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

export default Orders;
