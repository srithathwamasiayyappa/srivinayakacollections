import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Header = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    }

    return (
        <header className="bg-white shadow">
            <div className="mx-auto flex justify-between items-center py-4 px-6 sm:px-6 lg:px-8">
                <h1 className="text-xl font-bold text-gray-900">
                    {/* Empty block for flex space */}
                </h1>
                <div className="flex items-center space-x-4">
                    <span className="text-sm font-medium text-gray-700">Hello, {user?.name || 'Admin'}</span>
                    <button
                        onClick={handleLogout}
                        className="p-2 text-gray-500 hover:text-red-500 rounded-full hover:bg-red-50 transition"
                        title="Logout"
                    >
                        <LogOut size={20} />
                    </button>
                </div>
            </div>
        </header>
    );
};

export default Header;
