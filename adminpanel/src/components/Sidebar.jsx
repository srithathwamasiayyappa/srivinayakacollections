import React, { useState } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import {
    LayoutDashboard,
    Folders,
    Shirt,
    ShoppingCart,
    Store,
    Users,
    Settings,
    ChevronDown,
    ChevronRight,
    Tag,
    List,
    TicketPercent,
    CreditCard,
    Star,
    Image as ImageIcon,
    MessageCircle,
    FileText,
    FileCode,
    Ticket,
    Truck,
    Blocks,
    BarChart3,
    Bell,
    Clock,
    Smartphone,
    Mail,
    History,
    Download,
    ShieldCheck,
    Instagram,
    Layers,
    Percent
} from 'lucide-react';

const Sidebar = () => {
    const location = useLocation();

    // Auto-open groups based on current path
    const isCatOpen = ['/categories', '/sub-categories', '/child-categories', '/attributes'].includes(location.pathname);
    const isMarketingOpen = ['/coupons', '/banners'].includes(location.pathname);
    const isAppOpen = ['/app-management'].includes(location.pathname);
    const isCmOpen = ['/blogs', '/pages', '/faqs'].includes(location.pathname);
    const isToolsOpen = ['/tickets', '/reviews', '/transactions', '/shipping'].includes(location.pathname);

    const [catOpen, setCatOpen] = useState(isCatOpen || false);
    const [marketingOpen, setMarketingOpen] = useState(isMarketingOpen || false);
    const [cmsOpen, setCmsOpen] = useState(isMarketingOpen || false); // Added for Website CMS
    const [appOpen, setAppOpen] = useState(isAppOpen || false);
    const [cmOpen, setCmOpen] = useState(isCmOpen || false);
    const [toolsOpen, setToolsOpen] = useState(isToolsOpen || false);

    const navLink = (to, icon, label, end = false) => (
        <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
                `flex items-center space-x-3 px-4 py-2.5 rounded-lg transition-colors ${isActive
                    ? 'bg-amber-600 text-white shadow-lg'
                    : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                }`
            }
        >
            {icon}
            <span className="font-medium text-sm">{label}</span>
        </NavLink>
    );

    return (
        <aside className="w-64 bg-gray-900 h-screen text-white flex flex-col shrink-0 overflow-hidden">
            <Link to="/" className="h-16 flex items-center justify-center border-b border-gray-800">
                <span className="text-xl font-serif font-bold text-amber-500 uppercase tracking-tighter flex items-center gap-2"><img src="/logo.png" className="h-6 filter brightness-0 invert" alt="" /> Sri Vinayaka</span>
            </Link>

            <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto hide-scrollbar">
                {/* Dashboard */}
                {navLink('/', <LayoutDashboard size={18} />, 'Dashboard', true)}

                {/* Products */}
                {navLink('/products', <Shirt size={18} />, 'Products')}

                {/* Categories Group (collapsible) */}
                <div>
                    <button onClick={() => setCatOpen(!catOpen)} className="w-full flex items-center justify-between px-4 py-2.5 rounded-lg text-gray-300 hover:bg-gray-800 transition">
                        <span className="flex items-center gap-3"><Folders size={18} /><span className="font-medium text-sm">Catalog Setup</span></span>
                        {catOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                    </button>
                    {catOpen && (
                        <div className="ml-7 mt-1 space-y-1 border-l border-gray-700 pl-3">
                            {navLink('/categories', <List size={15} />, 'Main Categories')}
                            {navLink('/sub-categories', <Tag size={15} />, 'Sub-Categories')}
                            {navLink('/child-categories', <Layers size={15} />, 'Child Categories')}
                            {navLink('/attributes', <Blocks size={15} />, 'Attributes')}
                        </div>
                    )}
                </div>

                {/* Sales Group */}
                {navLink('/orders', <ShoppingCart size={18} />, 'Orders')}
                {navLink('/store-bookings', <Store size={18} />, 'Rapido Orders')}
                {navLink('/missed-bookings', <Clock size={18} />, 'Missed Bookings')}
                {navLink('/transactions', <CreditCard size={18} />, 'Transactions')}

                {/* Users Group */}
                {navLink('/customers', <Users size={18} />, 'Customers')}
                <div>
                    <button onClick={() => setMarketingOpen(!marketingOpen)} className="w-full flex items-center justify-between px-4 py-2.5 rounded-lg text-gray-300 hover:bg-gray-800 transition mt-2 border-t border-gray-800 pt-3">
                        <span className="flex items-center gap-3 font-semibold text-xs uppercase tracking-widest text-gray-500">Marketing</span>
                        {marketingOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                    </button>
                    {marketingOpen && (
                        <div className="space-y-1 mt-1">
                            {navLink('/coupons', <TicketPercent size={18} />, 'Coupons')}
                            {navLink('/notifications', <Bell size={18} />, 'Push Alerts')}
                            {navLink('/subscribers', <Mail size={18} />, 'Newsletter Circle')}
                        </div>
                    )}
                </div>

                {/* Website CMS Group */}
                <div>
                    <button onClick={() => setCmsOpen(!cmsOpen)} className="w-full flex items-center justify-between px-4 py-2.5 rounded-lg text-gray-300 hover:bg-gray-800 transition mt-2 border-t border-gray-800 pt-3">
                        <span className="flex items-center gap-3 font-semibold text-xs uppercase tracking-widest text-gray-500">Website CMS</span>
                        {cmsOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                    </button>
                    {cmsOpen && (
                        <div className="space-y-1 mt-1">
                            {navLink('/banners', <ImageIcon size={18} />, 'Hero Banners')}
                            {navLink('/brand-values', <ShieldCheck size={18} />, 'Brand Trust')}
                            {navLink('/atelier-cms', <History size={18} />, 'Atelier Story')}
                            {navLink('/app-promo-cms', <Download size={18} />, 'App Marketing')}
                            {navLink('/instagram-cms', <Instagram size={18} />, 'Instagram Feed')}
                            {navLink('/about-cms', <FileText size={18} />, 'About Us')}
                        </div>
                    )}
                </div>

                <div>
                    <button onClick={() => setAppOpen(!appOpen)} className="w-full flex items-center justify-between px-4 py-2.5 rounded-lg text-gray-300 hover:bg-gray-800 transition mt-2 border-t border-gray-800 pt-3">
                        <span className="flex items-center gap-3 font-semibold text-xs uppercase tracking-widest text-gray-500">Mobile App</span>
                        {appOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                    </button>
                    {appOpen && (
                        <div className="space-y-1 mt-1">
                            {navLink('/app-management', <Smartphone size={18} />, 'App Management')}
                        </div>
                    )}
                </div>

                {/* CMS Group */}
                <div>
                    <button onClick={() => setCmOpen(!cmOpen)} className="w-full flex items-center justify-between px-4 py-2.5 rounded-lg text-gray-300 hover:bg-gray-800 transition mt-2 border-t border-gray-800 pt-3">
                        <span className="flex items-center gap-3 font-semibold text-xs uppercase tracking-widest text-gray-500">CMS Context</span>
                        {cmOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                    </button>
                    {cmOpen && (
                        <div className="space-y-1 mt-1">
                            {navLink('/blogs', <FileText size={18} />, 'Blogs / News')}
                            {navLink('/pages', <FileCode size={18} />, 'Static Pages')}
                            {navLink('/faqs', <MessageCircle size={18} />, 'FAQs')}
                        </div>
                    )}
                </div>

                {/* Support & Tools Group */}
                <div>
                    <button onClick={() => setToolsOpen(!toolsOpen)} className="w-full flex items-center justify-between px-4 py-2.5 rounded-lg text-gray-300 hover:bg-gray-800 transition mt-2 border-t border-gray-800 pt-3">
                        <span className="flex items-center gap-3 font-semibold text-xs uppercase tracking-widest text-gray-500">Service</span>
                        {toolsOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                    </button>
                    {toolsOpen && (
                        <div className="space-y-1 mt-1">
                            {navLink('/tickets', <Ticket size={18} />, 'Support Tickets')}
                            {navLink('/reviews', <Star size={18} />, 'Product Reviews')}
                            {navLink('/shipping', <Truck size={18} />, 'Shipping Rates')}
                        </div>
                    )}
                </div>

                {/* Settings */}
                <div className="mt-2 border-t border-gray-800 pt-2">
                    {navLink('/settings', <Settings size={18} />, 'General Settings')}
                    {navLink('/payment-settings', <CreditCard size={18} />, 'Payment Gateway')}
                    {navLink('/tax-settings', <Percent size={18} />, 'Tax')}
                </div>
            </nav>

            {/* Footer */}
            <div className="px-4 py-4 border-t border-gray-800 text-xs text-gray-500 text-center">
                Admin Panel v2.0
            </div>
        </aside>
    );
};

export default Sidebar;
