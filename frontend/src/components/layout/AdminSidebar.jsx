import { NavLink, Link } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { Home, Package, Layers, ShoppingBag, Users, Settings, LogOut } from 'lucide-react';

export default function AdminSidebar({ isOpen, isMobile }) {
    const { logout } = useAuthStore();

    // Danh sách menu rút gọn theo yêu cầu
    const navItems = [
        { path: '/admin', icon: <Home size={22} strokeWidth={1.5} />, label: 'Dashboard' },
        { path: '/admin/categories', icon: <Layers size={22} strokeWidth={1.5} />, label: 'Categories' },
        { path: '/admin/products', icon: <Package size={22} strokeWidth={1.5} />, label: 'Products' },
        { path: '/admin/orders', icon: <ShoppingBag size={22} strokeWidth={1.5} />, label: 'Orders' },
        { path: '/admin/users', icon: <Users size={22} strokeWidth={1.5} />, label: 'Users' },
        { path: '/admin/settings', icon: <Settings size={22} strokeWidth={1.5} />, label: 'Settings' },
    ];

    return (
        <aside
            className={`fixed lg:static inset-y-0 left-0 z-30 bg-white border-r border-gray-200 flex flex-col transition-all duration-300 ease-in-out
                ${isOpen ? 'w-[260px]' : 'w-[80px]'} 
                ${isMobile ? (isOpen ? 'translate-x-0' : '-translate-x-full') : 'translate-x-0'}
            `}
        >
            {/* Vùng Logo - Đã cập nhật theo yêu cầu */}
            <div className={`h-[72px] flex items-center shrink-0 border-b border-gray-50 transition-all ${isOpen ? 'px-6' : 'justify-center'}`}>
                <Link to="/admin" className="flex items-center gap-3 overflow-hidden" title="Về trang chủ Admin">
                    {/* Icon Logo "N" */}
                    <div className="w-9 h-9 bg-primary-600 rounded flex items-center justify-center text-white font-black text-xl shrink-0">
                        N
                    </div>
                    {/* Chữ NEXUS EDC */}
                    <span className={`font-extrabold text-xl tracking-tight text-gray-900 transition-opacity duration-300 whitespace-nowrap ${isOpen ? 'opacity-100' : 'opacity-0 w-0'}`}>
                        NEXUS <span className="text-primary-600">EDC</span>
                    </span>
                </Link>
            </div>

            {/* Menu Điều Hướng */}
            <nav className="flex-1 py-6 overflow-y-auto custom-scrollbar flex flex-col gap-1">
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        end={item.path === '/admin'}
                        title={!isOpen ? item.label : ''}
                        className={({ isActive }) =>
                            `group flex items-center py-3 font-medium transition-all duration-200 border-l-[4px] ${
                                isActive
                                    ? 'border-primary-600 text-primary-600 bg-primary-50/50'
                                    : 'border-transparent text-gray-500 hover:text-primary-600 hover:bg-gray-50'
                            } ${!isOpen ? 'px-0 justify-center' : 'px-6'}`
                        }
                    >
                        <div className={`flex items-center ${!isOpen ? 'justify-center' : ''}`}>
                            <span className={`${!isOpen ? '' : 'mr-3'}`}>{item.icon}</span>
                            <span className={`transition-all duration-300 ${isOpen ? 'opacity-100 block' : 'opacity-0 hidden'}`}>
                                {item.label}
                            </span>
                        </div>
                    </NavLink>
                ))}
            </nav>

            {/* Nút Đăng Xuất */}
            <div className="p-4 border-t border-gray-100">
                <button
                    onClick={logout}
                    className={`flex items-center py-3 font-medium text-gray-500 hover:text-red-600 transition-colors w-full ${!isOpen ? 'justify-center' : 'px-6'}`}
                >
                    <LogOut size={22} strokeWidth={1.5} />
                    {isOpen && <span className="ml-3">Log Out</span>}
                </button>
            </div>
        </aside>
    );
}