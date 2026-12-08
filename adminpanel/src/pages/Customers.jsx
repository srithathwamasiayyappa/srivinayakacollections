import React, { useEffect, useState } from 'react';
import API from '../api';
import { Mail, Users, Calendar, Search } from 'lucide-react';

const formatDate = (value) => {
    if (!value) return 'N/A';
    return new Date(value).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    });
};

const Customers = () => {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchInput, setSearchInput] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [meta, setMeta] = useState({
        page: 1,
        pages: 1,
        limit: 10,
        total: 0,
        totalUsers: 0,
        todayUsers: 0,
    });

    const loadCustomers = async (page = currentPage, query = searchTerm) => {
        setLoading(true);
        try {
            const { data } = await API.get(`/api/users?page=${page}&limit=${meta.limit}&search=${encodeURIComponent(query || '')}`);
            const items = Array.isArray(data) ? data : data.users || [];
            setCustomers(items);

            if (data && !Array.isArray(data)) {
                setMeta({
                    page: data.page || page,
                    pages: data.pages || 1,
                    limit: data.limit || meta.limit,
                    total: data.total || items.length,
                    totalUsers: data.totalUsers ?? data.total ?? items.length,
                    todayUsers: data.todayUsers ?? 0,
                });

                if ((data.page || page) > (data.pages || 1) && (data.pages || 1) > 0) {
                    setCurrentPage(data.pages || 1);
                }
            }
        } catch (error) {
            console.error('Failed to fetch customers', error);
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
        loadCustomers(currentPage, searchTerm);
    }, [currentPage, searchTerm]);

    const safeCurrentPage = Math.min(currentPage, meta.pages || 1);
    const startItem = meta.total === 0 ? 0 : (safeCurrentPage - 1) * meta.limit + 1;
    const endItem = Math.min(safeCurrentPage * meta.limit, meta.total);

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
            <div className="mb-6 flex items-start justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-slate-950">Manage Customers</h1>
                    <p className="mt-2 text-sm text-slate-500">Review your registered customers and their contact details.</p>
                </div>
                <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Search Customers</label>
                    <div className="mt-2 flex items-center gap-2">
                        <Search size={16} className="text-slate-400" />
                        <input
                            type="text"
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            placeholder="Name, email, phone..."
                            className="w-full bg-transparent text-sm font-medium text-slate-900 outline-none placeholder:text-slate-400"
                        />
                    </div>
                </div>
            </div>

            <div className="mb-6 grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Total Users</p>
                    <div className="mt-2 flex items-end justify-between gap-3">
                        <p className="text-3xl font-black text-slate-950">{meta.totalUsers || 0}</p>
                        <Users size={22} className="text-amber-700" />
                    </div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Today Registered</p>
                    <div className="mt-2 flex items-end justify-between gap-3">
                        <p className="text-3xl font-black text-slate-950">{meta.todayUsers || 0}</p>
                        <Calendar size={22} className="text-rose-700" />
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-widest text-slate-400">S.No</th>
                            <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-widest text-slate-400">Name</th>
                            <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-widest text-slate-400">Contact</th>
                            <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-widest text-slate-400">Joined Date</th>
                            <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-widest text-slate-400">Role</th>
                            <th className="px-6 py-4 text-right text-xs font-black uppercase tracking-widest text-slate-400">Access</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {loading ? (
                            <tr>
                                <td colSpan="6" className="px-6 py-8 text-center text-gray-500">Loading...</td>
                            </tr>
                        ) : customers.length === 0 ? (
                            <tr>
                                <td colSpan="6" className="px-6 py-8 text-center text-gray-500">No customers found.</td>
                            </tr>
                        ) : (
                            customers.map((customer, index) => (
                                <tr key={customer._id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {(safeCurrentPage - 1) * meta.limit + index + 1}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                        {customer.name}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        <div className="flex items-center">
                                            <Mail size={14} className="mr-2" />
                                            {customer.email || 'No email'}
                                        </div>
                                        <div className="mt-1 text-xs text-amber-800 font-bold ml-5">
                                            {customer.phone || 'No phone'}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {formatDate(customer.createdAt)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        {customer.isAdmin ? (
                                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-purple-100 text-purple-800">
                                                Admin
                                            </span>
                                        ) : (
                                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                                Customer
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium border-l border-gray-100">
                                        <span className="text-xs text-gray-500">Read-only</span>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {!loading && meta.total > 0 && (
                <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm md:flex-row md:items-center md:justify-between">
                    <p className="text-sm font-medium text-slate-500">
                        Showing {startItem} to {endItem} of {meta.total} customers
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
        </div>
    );
};

export default Customers;
