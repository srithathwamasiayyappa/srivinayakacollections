import React, { useEffect, useState } from 'react';
import API from '../api';
import { Link } from 'react-router-dom';
import { IndianRupee, ShoppingBag, Users, Package, Calendar } from 'lucide-react';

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

const Dashboard = () => {
    const [stats, setStats] = useState({
        totalVolume: 0,
        totalOrders: 0,
        totalProducts: 0,
        totalCustomers: 0,
        newCustomersThisWeek: 0,
        customerGrowth: 0,
    });
    const [charts, setCharts] = useState([]);
    const [topProducts, setTopProducts] = useState([]);
    const [recentOrders, setRecentOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                const { data } = await API.get('/api/orders/dashboard-stats');
                setStats({
                    totalVolume: data.totalVolume || 0,
                    totalOrders: data.totalOrders || 0,
                    totalProducts: data.totalProducts || 0,
                    totalCustomers: data.totalCustomers || 0,
                    newCustomersThisWeek: data.newCustomersThisWeek || 0,
                    customerGrowth: data.customerGrowth || 0,
                });
                setCharts(data.charts || []);
                setTopProducts(data.topProducts || []);
                setRecentOrders(data.recentOrders || []);
            } catch (error) {
                console.error('Failed to load dashboard stats', error);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    const cards = [
        { title: 'Total Volume', value: `Rs. ${stats.totalVolume.toLocaleString('en-IN')}`, icon: IndianRupee, to: '/orders' },
        { title: 'Active Orders', value: stats.totalOrders, icon: ShoppingBag, to: '/orders' },
        { title: 'Products', value: stats.totalProducts, icon: Package, to: '/products' },
        { title: 'Customers', value: stats.totalCustomers, icon: Users, to: '/customers' },
    ];

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
                <div className="flex items-center text-sm text-gray-500 bg-white border px-4 py-2 rounded">
                    <Calendar size={16} className="mr-2" /> Last 30 Days
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {cards.map((card) => (
                    <Link key={card.title} to={card.to} className="bg-white rounded-lg border p-6">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-xs uppercase text-gray-500">{card.title}</p>
                                <h2 className="text-2xl font-bold mt-2">{card.value}</h2>
                                {card.title === 'Customers' && (
                                    <p className="mt-2 text-[10px] font-bold">
                                        <span className={stats.customerGrowth >= 0 ? 'text-emerald-600' : 'text-rose-600'}>
                                            {stats.customerGrowth >= 0 ? '+' : ''}{stats.customerGrowth.toFixed(1)}% 
                                        </span>
                                        <span className="text-gray-400 ml-1">vs last week</span>
                                    </p>
                                )}
                            </div>
                            <card.icon className="text-amber-600 w-8 h-8" />
                        </div>
                    </Link>
                ))}
            </div>

            {/* Performance Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                <div className="bg-white rounded-xl border p-8 shadow-sm">
                    <h3 className="text-sm font-black uppercase tracking-wider text-gray-400 mb-8">Revenue Performance (₹)</h3>
                    <div className="flex items-end justify-around gap-4 h-64 px-4">
                        {charts.map((item) => {
                            const maxRev = Math.max(...charts.map(c => c.revenue), 1);
                            const height = (item.revenue / maxRev) * 100;
                            return (
                                <div key={item.label} className="flex-1 h-full flex flex-col items-center group">
                                    <div className="w-full h-full bg-slate-50 rounded-t-xl relative flex items-end">
                                        <div 
                                            style={{ height: `${height}%` }}
                                            className="w-full bg-gradient-to-t from-emerald-600 to-emerald-400 rounded-t-xl transition-all duration-700 group-hover:brightness-110 shadow-[0_-4px_20px_rgba(5,150,105,0.1)]"
                                        />
                                        <div className="absolute inset-x-0 bottom-full mb-2 text-[10px] font-black text-emerald-700 text-center bg-white/90 backdrop-blur-sm border border-emerald-100 px-1.5 py-0.5 rounded shadow-sm">
                                            ₹{item.revenue.toLocaleString()}
                                        </div>
                                    </div>
                                    <p className="mt-4 text-[10px] font-black uppercase tracking-widest text-slate-400 whitespace-nowrap">{item.label}</p>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="bg-white rounded-xl border p-8 shadow-sm">
                    <h3 className="text-sm font-black uppercase tracking-wider text-gray-400 mb-8">Order Volume</h3>
                    <div className="flex items-end justify-around gap-4 h-64 px-4">
                        {charts.map((item) => {
                            const maxOrd = Math.max(...charts.map(c => c.orders), 1);
                            const height = (item.orders / maxOrd) * 100;
                            return (
                                <div key={item.label} className="flex-1 h-full flex flex-col items-center group">
                                    <div className="w-full h-full bg-slate-50 rounded-t-xl relative flex items-end">
                                        <div 
                                            style={{ height: `${height}%` }}
                                            className="w-full bg-gradient-to-t from-amber-600 to-amber-400 rounded-t-xl transition-all duration-700 group-hover:brightness-110 shadow-[0_-4px_20px_rgba(217,119,6,0.1)]"
                                        />
                                        <div className="absolute inset-x-0 bottom-full mb-2 text-[10px] font-black text-amber-700 text-center bg-white/90 backdrop-blur-sm border border-amber-100 px-1.5 py-0.5 rounded shadow-sm">
                                            {item.orders}
                                        </div>
                                    </div>
                                    <p className="mt-4 text-[10px] font-black uppercase tracking-widest text-slate-400 whitespace-nowrap">{item.label}</p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
                {/* Recent Orders Table */}
                <div className="lg:col-span-2 bg-white rounded-lg border overflow-hidden">
                    <div className="px-6 py-4 border-b flex justify-between items-center">
                        <h2 className="font-bold text-gray-900">Recent Orders</h2>
                        <Link to="/orders" className="text-xs font-black uppercase text-amber-700 hover:underline">View All</Link>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 text-[10px] font-black uppercase tracking-wider text-gray-500">
                                <tr>
                                    <th className="px-6 py-4">Order</th>
                                    <th className="px-6 py-4">Customer</th>
                                    <th className="px-6 py-4">Total</th>
                                    <th className="px-6 py-4">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {recentOrders.map((order) => (
                                    <tr key={order._id} className="hover:bg-gray-50/50 transition">
                                        <td className="px-6 py-4">
                                            <Link to="/orders" className="text-xs font-bold text-amber-700 hover:underline uppercase">
                                                {order._id.slice(-8)}
                                            </Link>
                                        </td>
                                        <td className="px-6 py-4 text-xs font-medium text-gray-900">{order.user?.name || 'Guest'}</td>
                                        <td className="px-6 py-4 text-xs font-bold text-gray-900">Rs. {Number(order.totalPrice || 0).toLocaleString('en-IN')}</td>
                                        <td className="px-6 py-4">
                                            <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 uppercase border border-amber-100">
                                                {normalizeOrderStatus(order.orderStatus)}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Top Selling Products */}
                <div className="bg-white rounded-lg border overflow-hidden">
                    <div className="px-6 py-4 border-b">
                        <h2 className="font-bold text-gray-900">Top Selling Products</h2>
                    </div>
                    <div className="p-6">
                        <div className="space-y-6">
                            {topProducts.map((product, index) => (
                                <Link key={product._id} to={`/products/${product._id}`} className="flex items-center gap-4 group hover:bg-slate-50 p-2 -mx-2 rounded-xl transition">
                                    <div className="relative">
                                        <img 
                                            src={product.image} 
                                            alt={product.name} 
                                            className="w-12 h-12 rounded-lg object-cover shadow-sm group-hover:scale-105 transition duration-300" 
                                        />
                                        <div className="absolute -top-2 -right-2 w-5 h-5 bg-amber-900 text-white text-[10px] font-black flex items-center justify-center rounded-full border-2 border-white shadow-sm">
                                            {index + 1}
                                        </div>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-xs font-bold text-gray-900 truncate group-hover:text-amber-900 transition">{product.name}</p>
                                        <p className="text-[10px] font-black uppercase text-gray-400 mt-1">{product.totalSold} Units Sold</p>
                                    </div>
                                    <div className="text-right">
                                        <div className="h-1.5 w-16 bg-slate-50 rounded-full overflow-hidden mt-1">
                                            <div 
                                                className="h-full bg-amber-600 rounded-full" 
                                                style={{ width: `${topProducts[0]?.totalSold > 0 ? (product.totalSold / topProducts[0].totalSold) * 100 : 0}%` }}
                                            />
                                        </div>
                                    </div>
                                </Link>
                            ))}
                            {topProducts.length === 0 && (
                                <p className="text-xs text-gray-400 text-center py-4">No sales data yet</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
