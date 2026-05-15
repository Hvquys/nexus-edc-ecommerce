import { useState, useEffect, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { SlidersHorizontal, Frown, ChevronRight, Home, X, CheckSquare, Square } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../utils/api.js';
import ProductCard from '../../components/common/ProductCard';

// Khai báo sẵn các khoảng giá để dùng chung
const PRICE_RANGES = [
    { id: 'all', label: 'Tất cả mức giá', min: 0, max: Infinity },
    { id: 'under500', label: 'Dưới 500.000₫', min: 0, max: 500000 },
    { id: '500to1000', label: '500.000₫ - 1.000.000₫', min: 500000, max: 1000000 },
    { id: '1000to3000', label: '1.000.000₫ - 3.000.000₫', min: 1000000, max: 3000000 },
    { id: 'over3000', label: 'Trên 3.000.000₫', min: 3000000, max: Infinity },
];

export default function ProductsPage() {
    // 1. LẤY PARAMS TỪ URL (Nguồn sự thật)
    const [searchParams, setSearchParams] = useSearchParams();

    const searchQuery = searchParams.get('search') || '';
    const categoryQuery = searchParams.get('category') || 'all';
    const priceQuery = searchParams.get('price') || 'all';
    const inStockQuery = searchParams.get('inStock') === 'true'; // Mặc định false (tất cả)
    const sortQuery = searchParams.get('sort') || 'newest';

    // 2. STATES DATA
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    // 3. FETCH DATA (Chỉ gọi 1 lần khi vào trang)
    useEffect(() => {
        const loadData = async () => {
            try {
                const [prodRes, catRes] = await Promise.all([
                    api.get('/products'),
                    api.get('/categories')
                ]);
                setProducts(prodRes.data.data);
                setCategories(catRes.data.data);
            } catch (error) {
                toast.error('Lỗi tải dữ liệu sản phẩm', error);
            } finally {
                setIsLoading(false);
            }
        };
        loadData();
    }, []);

    // 4. LOGIC LỌC ĐA LUỒNG & SẮP XẾP
    const processedProducts = useMemo(() => {
        let result = [...products];

        // Lọc TỪ KHÓA
        if (searchQuery) {
            const lowerQuery = searchQuery.toLowerCase();
            result = result.filter(p =>
                p.name.toLowerCase().includes(lowerQuery) ||
                p.brand.toLowerCase().includes(lowerQuery)
            );
        }

        // Lọc DANH MỤC
        if (categoryQuery !== 'all') {
            result = result.filter(p => p.category?.slug === categoryQuery);
        }

        // Lọc KHOẢNG GIÁ
        if (priceQuery !== 'all') {
            const selectedRange = PRICE_RANGES.find(r => r.id === priceQuery);
            if (selectedRange) {
                result = result.filter(p => {
                    const finalPrice = p.discountPrice > 0 ? p.discountPrice : p.price;
                    return finalPrice >= selectedRange.min && finalPrice <= selectedRange.max;
                });
            }
        }

        // Lọc TÌNH TRẠNG KHO
        if (inStockQuery) {
            result = result.filter(p => p.countInStock > 0);
        }

        // SẮP XẾP
        if (sortQuery === 'priceAsc') {
            result.sort((a, b) => (a.discountPrice || a.price) - (b.discountPrice || b.price));
        } else if (sortQuery === 'priceDesc') {
            result.sort((a, b) => (b.discountPrice || b.price) - (a.discountPrice || a.price));
        } // 'newest' đã được backend sort sẵn

        return result;
    }, [products, searchQuery, categoryQuery, priceQuery, inStockQuery, sortQuery]);

    // 5. HÀM CẬP NHẬT URL PARAMS CHUNG
    const updateFilter = (key, value) => {
        if (value === 'all' || value === false || value === '') {
            searchParams.delete(key);
        } else {
            searchParams.set(key, value);
        }
        setSearchParams(searchParams);
    };

    // Hàm xóa toàn bộ bộ lọc
    const clearAllFilters = () => {
        setSearchParams({});
    };

    // Tìm tên danh mục đang chọn để hiển thị Breadcrumb
    const currentCategoryName = categories.find(c => c.slug === categoryQuery)?.name;

    return (
        <div className="bg-gray-50 min-h-screen pb-12">

            {/* 1. BREADCRUMBS MỞ RỘNG */}
            <div className="bg-white border-b border-gray-200 py-4 mb-8">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <nav className="flex items-center gap-2 text-sm text-gray-500 overflow-x-auto whitespace-nowrap">
                        <Link to="/" className="hover:text-primary-600 flex items-center gap-1"><Home size={16}/> Trang chủ</Link>
                        <ChevronRight size={16} className="text-gray-400 flex-shrink-0" />
                        <Link to="/products" className="hover:text-primary-600">Sản phẩm</Link>

                        {categoryQuery !== 'all' && currentCategoryName && (
                            <>
                                <ChevronRight size={16} className="text-gray-400 flex-shrink-0" />
                                <span className="text-gray-800 font-medium">{currentCategoryName}</span>
                            </>
                        )}

                        {searchQuery && (
                            <>
                                <ChevronRight size={16} className="text-gray-400 flex-shrink-0" />
                                <span className="text-gray-800 font-medium">Tìm kiếm: "{searchQuery}"</span>
                            </>
                        )}
                    </nav>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                {/* 2. KHU VỰC HIỂN THỊ ACTIVE FILTERS (THẺ LỌC) */}
                {(searchQuery || categoryQuery !== 'all' || priceQuery !== 'all' || inStockQuery) && (
                    <div className="mb-6 flex flex-wrap items-center gap-2">
                        <span className="text-sm font-medium text-gray-600 mr-2">Đang lọc theo:</span>

                        {searchQuery && (
                            <span className="inline-flex items-center gap-1 bg-primary-50 text-primary-700 text-sm px-3 py-1 rounded-full border border-primary-200">
                                Từ khóa: <span className="font-bold">{searchQuery}</span>
                                <button onClick={() => updateFilter('search', '')} className="hover:bg-primary-200 rounded-full p-0.5 ml-1 transition-colors"><X size={14}/></button>
                            </span>
                        )}

                        {categoryQuery !== 'all' && currentCategoryName && (
                            <span className="inline-flex items-center gap-1 bg-primary-50 text-primary-700 text-sm px-3 py-1 rounded-full border border-primary-200">
                                Danh mục: <span className="font-bold">{currentCategoryName}</span>
                                <button onClick={() => updateFilter('category', 'all')} className="hover:bg-primary-200 rounded-full p-0.5 ml-1 transition-colors"><X size={14}/></button>
                            </span>
                        )}

                        {priceQuery !== 'all' && (
                            <span className="inline-flex items-center gap-1 bg-primary-50 text-primary-700 text-sm px-3 py-1 rounded-full border border-primary-200">
                                Giá: <span className="font-bold">{PRICE_RANGES.find(r => r.id === priceQuery)?.label}</span>
                                <button onClick={() => updateFilter('price', 'all')} className="hover:bg-primary-200 rounded-full p-0.5 ml-1 transition-colors"><X size={14}/></button>
                            </span>
                        )}

                        {inStockQuery && (
                            <span className="inline-flex items-center gap-1 bg-primary-50 text-primary-700 text-sm px-3 py-1 rounded-full border border-primary-200">
                                <span className="font-bold">Chỉ hiện hàng còn sẵn</span>
                                <button onClick={() => updateFilter('inStock', false)} className="hover:bg-primary-200 rounded-full p-0.5 ml-1 transition-colors"><X size={14}/></button>
                            </span>
                        )}

                        <button onClick={clearAllFilters} className="text-sm text-red-500 hover:text-red-700 font-medium underline ml-2">
                            Xóa tất cả
                        </button>
                    </div>
                )}

                <div className="flex flex-col lg:flex-row gap-8">

                    {/* BÊN TRÁI: SIDEBAR BỘ LỌC CHI TIẾT */}
                    <div className="w-full lg:w-64 flex-shrink-0 space-y-6">

                        {/* Box 1: Danh mục */}
                        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                            <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2 uppercase tracking-wider text-sm">
                                <SlidersHorizontal size={18} className="text-primary-600" />
                                Danh mục
                            </h3>
                            <ul className="space-y-2 max-h-60 overflow-y-auto custom-scrollbar pr-2">
                                <li>
                                    <button
                                        onClick={() => updateFilter('category', 'all')}
                                        className={`w-full text-left px-3 py-2 rounded-lg transition-colors text-sm font-medium ${categoryQuery === 'all' ? 'bg-primary-50 text-primary-600' : 'text-gray-600 hover:bg-gray-50 hover:text-primary-600'}`}
                                    >
                                        Tất cả danh mục
                                    </button>
                                </li>
                                {/* Lọc ra cả gốc lẫn con để user dễ chọn */}
                                {categories.map(cat => (
                                    <li key={cat._id}>
                                        <button
                                            onClick={() => updateFilter('category', cat.slug)}
                                            className={`w-full text-left px-3 py-2 rounded-lg transition-colors text-sm font-medium ${categoryQuery === cat.slug ? 'bg-primary-50 text-primary-600' : 'text-gray-600 hover:bg-gray-50 hover:text-primary-600'}`}
                                        >
                                            {cat.parent ? <span className="ml-4 text-gray-400">↳ </span> : ''}
                                            {cat.name}
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Box 2: Lọc theo giá */}
                        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                            <h3 className="font-bold text-gray-900 mb-4 uppercase tracking-wider text-sm">Mức giá</h3>
                            <div className="space-y-3">
                                {PRICE_RANGES.map(range => (
                                    <label key={range.id} className="flex items-center gap-3 cursor-pointer group">
                                        <input
                                            type="radio"
                                            name="priceFilter"
                                            checked={priceQuery === range.id}
                                            onChange={() => updateFilter('price', range.id)}
                                            className="w-4 h-4 text-primary-600 focus:ring-primary-500 cursor-pointer"
                                        />
                                        <span className={`text-sm transition-colors ${priceQuery === range.id ? 'text-primary-600 font-bold' : 'text-gray-600 group-hover:text-primary-600'}`}>
                                            {range.label}
                                        </span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Box 3: Tình trạng kho */}
                        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                            <h3 className="font-bold text-gray-900 mb-4 uppercase tracking-wider text-sm">Tình trạng</h3>
                            <label className="flex items-center gap-3 cursor-pointer group" onClick={() => updateFilter('inStock', !inStockQuery)}>
                                {inStockQuery ? <CheckSquare size={20} className="text-primary-600" /> : <Square size={20} className="text-gray-400 group-hover:text-primary-500" />}
                                <span className="text-sm font-medium text-gray-700 group-hover:text-primary-600">Chỉ hiện hàng còn sẵn</span>
                            </label>
                        </div>

                    </div>

                    {/* BÊN PHẢI: LƯỚI SẢN PHẨM & SẮP XẾP */}
                    <div className="flex-1">

                        {/* Thanh công cụ sắp xếp */}
                        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 mb-6 flex flex-col sm:flex-row justify-between items-center gap-4">
                            <p className="text-sm text-gray-500 font-medium">
                                Hiển thị <span className="text-gray-900 font-bold">{processedProducts.length}</span> sản phẩm
                            </p>
                            <div className="flex items-center gap-3 w-full sm:w-auto">
                                <label className="text-sm text-gray-600 font-medium whitespace-nowrap">Sắp xếp:</label>
                                <select
                                    value={sortQuery}
                                    onChange={(e) => updateFilter('sort', e.target.value)}
                                    className="w-full sm:w-auto border border-gray-300 rounded-lg text-sm px-3 py-2 focus:ring-2 focus:ring-primary-500 outline-none bg-gray-50 cursor-pointer"
                                >
                                    <option value="newest">Hàng mới nhất</option>
                                    <option value="priceAsc">Giá: Thấp đến Cao</option>
                                    <option value="priceDesc">Giá: Cao xuống Thấp</option>
                                </select>
                            </div>
                        </div>

                        {/* Lưới hiển thị */}
                        {isLoading ? (
                            <div className="flex justify-center py-20"><div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div></div>
                        ) : processedProducts.length > 0 ? (
                            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
                                {processedProducts.map(product => (
                                    <ProductCard key={product._id} product={product} />
                                ))}
                            </div>
                        ) : (
                            <div className="bg-white rounded-2xl border border-gray-100 py-20 flex flex-col items-center justify-center text-center px-4 shadow-sm">
                                <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                                    <Frown size={40} className="text-gray-300" />
                                </div>
                                <h3 className="text-xl font-bold text-gray-800 mb-2">Không tìm thấy sản phẩm</h3>
                                <p className="text-gray-500 max-w-md">Rất tiếc, chúng tôi không tìm thấy sản phẩm nào phù hợp với bộ lọc. Hãy thử xóa bớt các điều kiện lọc!</p>
                                <button onClick={clearAllFilters} className="mt-6 px-6 py-2 bg-primary-50 text-primary-600 font-bold rounded-lg hover:bg-primary-100 transition-colors">
                                    Xóa bộ lọc ngay
                                </button>
                            </div>
                        )}

                    </div>
                </div>

            </div>
        </div>
    );
}