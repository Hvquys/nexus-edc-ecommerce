import { User, LogIn, UserPlus, FileText, Settings, LogOut, LayoutDashboard } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

// Đổi lại import thành useAuthStore để khớp với file Store chúng ta đã tạo
import { useAuthStore } from '../../store/authStore';

export default function AccountDropdown() {
    const { userInfo, logout } = useAuthStore();
    const navigate = useNavigate();

    // Chuyển thành async để đợi API xóa Cookie và Session hoàn tất
    const handleLogout = async () => {
        await logout();
        navigate('/');
    };

    return (
        <div className="relative group">
            {/* Nút bấm (Icon User) */}
            <button className="flex items-center gap-2 p-2 rounded-full hover:bg-gray-100 transition text-gray-700">
                <User size={24} />
                {/* Chỉ hiện tên trên màn hình desktop */}
                {userInfo && <span className="hidden lg:block text-sm font-medium">{userInfo.name}</span>}
            </button>

            {/* Menu xổ xuống (Dropdown) - Mặc định ẩn, hiện khi hover vào group */}
            <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-md shadow-lg border border-gray-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">

                {userInfo ? (
                    <div className="py-2">
                        <div className="px-4 py-2 border-b mb-2">
                            <p className="text-sm text-gray-500">Xin chào,</p>
                            <p className="text-sm font-bold text-emerald-700 truncate">{userInfo.name}</p>
                        </div>

                        {/* Nếu là Admin thì hiện nút vào Dashboard */}
                        {['ADMIN', 'SUPER_ADMIN'].includes(userInfo.role) && (
                            <Link to="/admin" className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-emerald-50 hover:text-emerald-700 transition">
                                <LayoutDashboard size={16} /> Bảng Quản Trị
                            </Link>
                        )}

                        <Link to="/profile" className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition">
                            <Settings size={16} /> Thông tin tài khoản
                        </Link>
                        <Link to="/profile" className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition">
                            <FileText size={16} /> Lịch sử đơn hàng
                        </Link>

                        <div className="border-t mt-2 pt-2">
                            <button onClick={handleLogout} className="w-full text-left flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition">
                                <LogOut size={16} /> Đăng xuất
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="py-2">
                        <Link to="/login" className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition">
                            <LogIn size={16} /> Đăng nhập
                        </Link>
                        <Link to="/register" className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition">
                            <UserPlus size={16} /> Đăng ký
                        </Link>
                        {/* Khách chưa đăng nhập bấm vào đây sẽ được điều hướng tới trang login */}
                        <Link to="/login?redirect=tracking" className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition">
                            <FileText size={16} /> Tra cứu đơn hàng
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
}