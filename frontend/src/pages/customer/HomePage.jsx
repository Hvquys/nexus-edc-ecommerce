import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Zap, Shield, Truck } from 'lucide-react';
import api from '../../utils/api.js';
import toast from 'react-hot-toast';
import ProductCard from '../../components/common/ProductCard';

export default function HomePage() {
    const [products, setProducts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    // FETCH DATA
    useEffect(() => {
        const fetchProducts = async () => {
            try {
                // Tạm thời lấy tất cả sản phẩm, sau này có thể tối ưu bằng cách truyền query params ?isFeatured=true
                const { data } = await api.get('/products');
                setProducts(data.data);
            } catch (error) {
                toast.error('Lỗi khi tải dữ liệu sản phẩm', error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchProducts();
    }, []);

    // Bóc tách danh sách sản phẩm theo cờ (flags)
    const featuredProducts = products.filter(p => p.isFeatured).slice(0, 8); // Lấy tối đa 8 cái nổi bật
    const newArrivalProducts = products.filter(p => p.isNewArrival).slice(0, 8); // Lấy tối đa 8 cái mới về

    return (
        <div className="bg-gray-50 min-h-screen pb-12">

            {/* 1. HERO BANNER */}
            <div className="bg-gray-900 text-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 flex flex-col items-center text-center">
                    <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6">
                        NEXUS <span className="text-primary-500">EDC</span>
                    </h1>
                    <p className="text-lg md:text-xl text-gray-400 max-w-2xl mb-10">
                        Hệ thống cung cấp trang thiết bị mang theo hàng ngày (Everyday Carry), dao gập, đèn pin và công cụ sinh tồn chất lượng cao nhất.
                    </p>
                    <Link
                        to="/products"
                        className="bg-primary-600 hover:bg-primary-700 text-white font-bold py-3 px-8 rounded-full transition-all flex items-center gap-2"
                    >
                        Khám phá ngay <ArrowRight size={20} />
                    </Link>
                </div>
            </div>

            {/* 2. CHÍNH SÁCH / ƯU ĐIỂM (Features) */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
                <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 md:p-8 grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
                    <div className="flex flex-col items-center">
                        <div className="w-12 h-12 bg-primary-50 text-primary-600 rounded-full flex items-center justify-center mb-4">
                            <Zap size={24} />
                        </div>
                        <h3 className="font-bold text-gray-800">Giao hàng Hỏa tốc</h3>
                        <p className="text-sm text-gray-500 mt-2">Nhận hàng trong 2H tại nội thành</p>
                    </div>
                    <div className="flex flex-col items-center">
                        <div className="w-12 h-12 bg-primary-50 text-primary-600 rounded-full flex items-center justify-center mb-4">
                            <Shield size={24} />
                        </div>
                        <h3 className="font-bold text-gray-800">Bảo hành Trọn đời</h3>
                        <p className="text-sm text-gray-500 mt-2">Áp dụng cho các dòng dao đa năng</p>
                    </div>
                    <div className="flex flex-col items-center">
                        <div className="w-12 h-12 bg-primary-50 text-primary-600 rounded-full flex items-center justify-center mb-4">
                            <Truck size={24} />
                        </div>
                        <h3 className="font-bold text-gray-800">Freeship Toàn quốc</h3>
                        <p className="text-sm text-gray-500 mt-2">Cho đơn hàng từ 1.500.000 VNĐ</p>
                    </div>
                </div>
            </div>

            {/* 3. KHU VỰC: SẢN PHẨM NỔI BẬT */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
                <div className="flex justify-between items-end mb-8">
                    <div>
                        <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Sản Phẩm Nổi Bật</h2>
                        <div className="w-20 h-1 bg-primary-500 mt-2 rounded-full"></div>
                    </div>
                    <Link to="/products" className="text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1 text-sm md:text-base">
                        Xem tất cả <ChevronRight size={18} />
                    </Link>
                </div>

                {isLoading ? (
                    <div className="flex justify-center py-10"><div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div></div>
                ) : featuredProducts.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                        {featuredProducts.map(product => (
                            <ProductCard key={product._id} product={product} />
                        ))}
                    </div>
                ) : (
                    <p className="text-gray-500 text-center py-10">Chưa có sản phẩm nổi bật nào.</p>
                )}
            </div>

            {/* 4. KHU VỰC: HÀNG MỚI VỀ */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20 mb-10">
                <div className="flex justify-between items-end mb-8">
                    <div>
                        <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Hàng Mới Về</h2>
                        <div className="w-20 h-1 bg-primary-500 mt-2 rounded-full"></div>
                    </div>
                    <Link to="/products" className="text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1 text-sm md:text-base">
                        Xem tất cả <ChevronRight size={18} />
                    </Link>
                </div>

                {isLoading ? (
                    <div className="flex justify-center py-10"><div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div></div>
                ) : newArrivalProducts.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                        {newArrivalProducts.map(product => (
                            <ProductCard key={product._id} product={product} />
                        ))}
                    </div>
                ) : (
                    <p className="text-gray-500 text-center py-10">Chưa có sản phẩm mới nào.</p>
                )}
            </div>

        </div>
    );
}

// Bổ sung icon ChevronRight dùng ở mục 3 & 4
import { ChevronRight } from 'lucide-react';