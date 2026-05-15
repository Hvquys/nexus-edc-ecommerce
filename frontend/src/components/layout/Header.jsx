import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ShoppingCart, Menu, X, ChevronDown } from 'lucide-react';
import { useCartStore } from '../../store/cartStore';

// Import 2 component con
import AccountDropdown from './AccountDropdown';
import CartDrawer from './CartDrawer';

export default function Header() {
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [keyword, setKeyword] = useState('');

    // SỬA LỖI Ở ĐÂY: Lấy mảng cartItems ra và tự tính tổng số lượng
    const cartItems = useCartStore((state) => state.cartItems);
    const totalItems = cartItems.reduce((acc, item) => acc + item.qty, 0);

    const navigate = useNavigate();

    // Xử lý khi nhấn Enter ở ô tìm kiếm
    const handleSearch = (e) => {
        e.preventDefault();
        if (keyword.trim()) {
            // Sửa '/product' thành '/products' cho đúng route
            navigate(`/products?search=${keyword}`);
            setKeyword('');
            setIsMobileMenuOpen(false);
        }
    };

    return (
        <header className="bg-white shadow-sm sticky top-0 z-40">
            <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4 lg:gap-8">

                {/* 1. Nút Menu Mobile */}
                <button
                    className="lg:hidden p-2 text-gray-600"
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                >
                    {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                </button>

                {/* 2. Cụm Logo (Trái) */}
                <div className="flex-shrink-0 flex items-center">
                    <Link to="/" className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-primary-600 rounded flex items-center justify-center text-white font-black text-xl">
                            N
                        </div>
                        <span className="font-extrabold text-xl md:text-2xl tracking-tight text-gray-900">
                            NEXUS <span className="text-primary-600">EDC</span>
                        </span>
                    </Link>
                </div>

                {/* 3. Cụm Điều hướng & Tìm kiếm (Chỉ Desktop) */}
                <div className="hidden lg:flex flex-grow items-center justify-center gap-8">
                    <nav className="flex items-center gap-6 font-medium text-gray-600">
                        <Link to="/" className="hover:text-primary-600 transition-colors">Trang chủ</Link>
                        <Link to="/products" className="hover:text-primary-600 transition-colors">Sản phẩm</Link>

                        <div className="relative group cursor-pointer py-2">
                            <span className="flex items-center gap-1 hover:text-primary-600 transition-colors">
                                Danh mục <ChevronDown size={14} />
                            </span>
                            <div className="absolute top-full left-0 w-48 bg-white border border-gray-100 rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 overflow-hidden">
                                <div className="flex flex-col py-1">
                                    <Link to="/products?category=balo-tui-xach" className="px-4 py-2 hover:bg-primary-50 hover:text-primary-600 text-sm transition-colors">Balo & Túi xách</Link>
                                    <Link to="/products?category=vi-nam" className="px-4 py-2 hover:bg-primary-50 hover:text-primary-600 text-sm transition-colors">Ví nam</Link>
                                    <Link to="/products?category=dung-cu-da-nang" className="px-4 py-2 hover:bg-primary-50 hover:text-primary-600 text-sm transition-colors">Dụng cụ đa năng</Link>
                                    <Link to="/products?category=den-pin" className="px-4 py-2 hover:bg-primary-50 hover:text-primary-600 text-sm transition-colors">Đèn pin</Link>
                                </div>
                            </div>
                        </div>

                        <Link to="/about" className="hover:text-primary-600 transition-colors">Về chúng tôi</Link>
                    </nav>

                    <form onSubmit={handleSearch} className="relative w-full max-w-xs">
                        <input
                            type="text"
                            placeholder="Tìm đồ EDC..."
                            value={keyword}
                            onChange={(e) => setKeyword(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 rounded-full border border-gray-200 bg-gray-50 focus:bg-white focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all text-sm"
                        />
                        <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
                    </form>
                </div>

                {/* 4. Cụm Tiện ích (Phải) */}
                <div className="flex items-center gap-2 sm:gap-4 flex-shrink-0">
                    <AccountDropdown />

                    <button
                        onClick={() => setIsCartOpen(true)}
                        className="relative p-2 text-gray-600 hover:text-primary-600 hover:bg-primary-50 rounded-full transition-colors"
                    >
                        <ShoppingCart size={24} />
                        {totalItems > 0 && (
                            <span className="absolute top-0 right-0 bg-red-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center translate-x-1/4 -translate-y-1/4">
                                {totalItems}
                            </span>
                        )}
                    </button>
                </div>
            </div>

            {/* 5. Menu Mobile */}
            {isMobileMenuOpen && (
                <div className="lg:hidden border-t border-gray-100 bg-white absolute w-full left-0 px-4 py-4 space-y-4 shadow-lg z-30">
                    <form onSubmit={handleSearch} className="relative">
                        <input
                            type="text"
                            placeholder="Tìm kiếm..."
                            value={keyword}
                            onChange={(e) => setKeyword(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:border-primary-500"
                        />
                        <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
                    </form>
                    <nav className="flex flex-col gap-3 text-gray-700 font-medium">
                        <Link to="/" onClick={() => setIsMobileMenuOpen(false)}>Trang chủ</Link>
                        <Link to="/products" onClick={() => setIsMobileMenuOpen(false)}>Tất cả Sản phẩm</Link>
                        <span className="text-gray-400 text-sm font-normal bg-gray-50 px-2 py-1 rounded">-- Danh mục --</span>
                        <Link to="/products?category=balo-tui-xach" className="pl-4 hover:text-primary-600" onClick={() => setIsMobileMenuOpen(false)}>Balo & Túi xách</Link>
                        <Link to="/products?category=dung-cu-da-nang" className="pl-4 hover:text-primary-600" onClick={() => setIsMobileMenuOpen(false)}>Dụng cụ đa năng</Link>
                    </nav>
                </div>
            )}

            <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
        </header>
    );
}