import { Search, Menu } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

export default function AdminHeader({ toggleSidebar }) {
    const { userInfo } = useAuthStore();

    // Logic xác định role hiển thị
    const displayRole = userInfo?.role === 'super_admin' ? 'Super Admin' : 'Admin';

    return (
        <header className="h-[72px] bg-white border-b border-gray-200 flex items-center justify-between px-4 lg:px-8 shrink-0 z-10">

            {/* TRÁI: Nút Toggle Sidebar (Luôn hiện) + Search */}
            <div className="flex items-center gap-4 flex-1">
                <button
                    onClick={toggleSidebar}
                    className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors"
                    title="Toggle Menu"
                >
                    <Menu size={24} />
                </button>

                <div className="hidden sm:flex items-center relative w-[300px]">
                    <Search size={18} className="absolute left-4 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search anything..."
                        className="w-full bg-gray-100/80 border-none rounded-full py-2.5 pl-11 pr-4 text-sm focus:ring-1 focus:ring-primary-500 text-gray-700 transition-all"
                    />
                </div>
            </div>

            {/* PHẢI: User Profile */}
            <div className="flex items-center gap-4 shrink-0">
                <div className="h-8 w-px bg-gray-200 mx-2 hidden sm:block"></div>

                <div className="flex items-center gap-3 pl-2 group cursor-pointer">
                    <div className="text-right hidden sm:block">
                        <p className="text-sm font-bold text-gray-800 leading-tight group-hover:text-primary-600 transition-colors">
                            {userInfo?.name || 'User Name'}
                        </p>
                        <p className="text-[11px] text-primary-600 font-bold uppercase tracking-wider">
                            {displayRole}
                        </p>
                    </div>

                    {/* Avatar Profile */}
                    <div className="w-10 h-10 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-bold border-2 border-white shadow-sm overflow-hidden">
                        {userInfo?.name?.charAt(0).toUpperCase() || 'A'}
                    </div>
                </div>
            </div>
        </header>
    );
}