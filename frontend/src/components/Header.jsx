import { Link } from 'react-router-dom';
import { useCartStore } from '../store/cartStore';
import { useUserStore } from '../store/userStore';

// Nhận 2 props searchTerm và setSearchTerm từ trang nào gọi nó
function Header({ searchTerm, setSearchTerm }) {
    const userInfo = useUserStore((state) => state.userInfo);
    const logout = useUserStore((state) => state.logout);
    const totalItems = useCartStore((state) => state.getTotalItems());

    return (
        <header className="bg-nx-surface shadow-sm py-4 sticky top-0 z-50">
            <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4">
                <Link to="/" className="text-2xl font-bold text-nx-primary tracking-wider">NEXUS EDC</Link>

                {/* Ô tìm kiếm: Chỉ hiện nếu trang đó có truyền hàm setSearchTerm */}
                {setSearchTerm && (
                    <div className="w-full md:w-1/2">
                        <input
                            type="text"
                            placeholder="Tìm kiếm sản phẩm..."
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-nx-primary"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                )}

                <div className="flex items-center gap-3">
                    {userInfo ? (
                        <div className="flex items-center gap-3">
                            {/* CHÈN ĐOẠN NÀY: Menu của Admin */}
                            {userInfo.isAdmin && (
                                <div className="flex gap-2 mr-2 border-r pr-4">
                                    <Link to="/admin/productlist" className="font-medium text-xs md:text-sm text-white bg-nx-primary px-3 py-1 rounded-lg hover:bg-nx-primary-hover transition">
                                        Kho hàng
                                    </Link>
                                    <Link to="/admin/orderlist" className="font-medium text-xs md:text-sm text-white bg-indigo-600 px-3 py-1 rounded-lg hover:bg-indigo-700 transition">
                                        Đơn hàng
                                    </Link>
                                    <Link to="/admin/userlist" className="font-medium text-xs md:text-sm text-white bg-teal-600 px-3 py-1 rounded-lg hover:bg-teal-700 transition">
                                        Khách hàng
                                    </Link>
                                </div>
                            )}
                            <Link
                                to="/profile"
                                className="font-semibold text-nx-text bg-nx-bg px-3 py-1 rounded-lg hover:bg-gray-200 transition cursor-pointer"
                            >
                                Chào, {userInfo.name}
                            </Link>
                            <button
                                onClick={logout}
                                className="text-sm font-medium text-red-500 hover:text-red-700 transition"
                            >
                                Thoát
                            </button>
                        </div>
                    ) : (
                        <Link to="/login" className="font-medium text-nx-text hover:text-nx-primary transition">
                            Đăng nhập
                        </Link>
                    )}
                    <Link to="/cart" className="font-medium text-nx-text hover:text-nx-primary">
                        Giỏ hàng ({totalItems})
                    </Link>
                </div>
            </div>
        </header>
    );
}

export default Header;