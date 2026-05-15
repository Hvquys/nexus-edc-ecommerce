import { useState } from 'react';
import { Plus, Search, Edit, Trash2, AlertCircle, Star, Sparkles } from 'lucide-react';

// Cập nhật Mock Data bám sát Schema từ productController.js
const mockProducts = [
    {
        _id: '1',
        name: 'Balo Leo Núi Siêu Nhẹ',
        brand: 'Osprey',
        category: { _id: 'c1', name: 'Balo & Túi' },
        price: 3500000,
        discountPrice: 3200000,
        countInStock: 15,
        isFeatured: true,
        isNewArrival: false
    },
    {
        _id: '2',
        name: 'Đèn Pin Siêu Sáng EDC',
        brand: 'Olight',
        category: { _id: 'c2', name: 'Ánh sáng' },
        price: 1200000,
        discountPrice: null,
        countInStock: 3, // Sắp hết hàng
        isFeatured: false,
        isNewArrival: true
    },
    {
        _id: '3',
        name: 'Dao Gấp Đa Năng',
        brand: 'Victorinox',
        category: { _id: 'c3', name: 'Dụng cụ' },
        price: 850000,
        discountPrice: null,
        countInStock: 0, // Hết hàng
        isFeatured: false,
        isNewArrival: false
    },
];

const AdminProductPage = () => {
    // State quản lý Toolbar
    const [searchTerm, setSearchTerm] = useState('');
    const [sortBy, setSortBy] = useState('newest'); // newest, az, za
    const [filterCategory, setFilterCategory] = useState('');
    const [filterLowStock, setFilterLowStock] = useState(false);

    return (
        <div className="space-y-6">
            {/* 1. Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <div className="text-sm text-gray-500 mb-1">Admin / Products</div>
                    <h1 className="text-2xl font-bold text-gray-800">Quản lý Sản phẩm</h1>
                </div>
                <button className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg transition-colors cursor-pointer">
                    <Plus size={20} />
                    <span>Thêm Sản phẩm</span>
                </button>
            </div>

            {/* 2. Toolbar & Bộ lọc */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col xl:flex-row gap-4">
                {/* Search */}
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    <input
                        type="text"
                        placeholder="Tìm theo tên sản phẩm..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
                    />
                </div>

                {/* Filters Group */}
                <div className="flex flex-wrap items-center gap-3">
                    {/* Lọc danh mục */}
                    <select
                        value={filterCategory}
                        onChange={(e) => setFilterCategory(e.target.value)}
                        className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white cursor-pointer"
                    >
                        <option value="">Tất cả danh mục</option>
                        <option value="c1">Balo & Túi</option>
                        <option value="c2">Ánh sáng</option>
                        <option value="c3">Dụng cụ</option>
                    </select>

                    {/* Sắp xếp */}
                    <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white cursor-pointer"
                    >
                        <option value="newest">Mới nhất</option>
                        <option value="az">Tên A-Z</option>
                        <option value="za">Tên Z-A</option>
                    </select>

                    {/* Toggle Sắp hết hàng */}
                    <button
                        onClick={() => setFilterLowStock(!filterLowStock)}
                        className={`flex items-center gap-2 px-4 py-2 border rounded-lg transition-colors cursor-pointer ${
                            filterLowStock
                                ? 'bg-amber-50 border-amber-200 text-amber-700'
                                : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                        }`}
                    >
                        <AlertCircle size={18} />
                        <span className="font-medium text-sm">Sắp hết hàng (≤ 5)</span>
                    </button>
                </div>
            </div>

            {/* 3. Data Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[800px]">
                        <thead>
                        <tr className="bg-gray-50 border-b border-gray-100 text-sm font-medium text-gray-500">
                            <th className="p-4 w-1/3">Sản phẩm</th>
                            <th className="p-4">Thương hiệu & Danh mục</th>
                            <th className="p-4">Giá bán</th>
                            <th className="p-4">Tồn kho</th>
                            <th className="p-4 text-right">Hành động</th>
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                        {mockProducts.map((product) => (
                            <tr key={product._id} className="hover:bg-gray-50/50 transition-colors">
                                <td className="p-4">
                                    <div className="flex flex-col">
                      <span className="font-medium text-gray-800 flex items-center gap-2">
                        {product.name}
                          {product.isFeatured && <Star size={14} className="text-yellow-400 fill-yellow-400" title="Nổi bật" />}
                          {product.isNewArrival && <Sparkles size={14} className="text-primary-500" title="Hàng mới" />}
                      </span>
                                    </div>
                                </td>
                                <td className="p-4">
                                    <div className="flex flex-col">
                                        <span className="text-gray-800 font-medium">{product.brand}</span>
                                        <span className="text-xs text-gray-500">{product.category.name}</span>
                                    </div>
                                </td>
                                <td className="p-4">
                                    <div className="flex flex-col">
                                        {product.discountPrice ? (
                                            <>
                                                <span className="font-medium text-red-600">{product.discountPrice.toLocaleString('vi-VN')} đ</span>
                                                <span className="text-xs text-gray-400 line-through">{product.price.toLocaleString('vi-VN')} đ</span>
                                            </>
                                        ) : (
                                            <span className="font-medium text-gray-800">{product.price.toLocaleString('vi-VN')} đ</span>
                                        )}
                                    </div>
                                </td>
                                <td className="p-4">
                                    <div className="flex flex-col gap-1 items-start">
                                        <span className="text-gray-800 font-medium">{product.countInStock}</span>
                                        <span className={`px-2 py-0.5 rounded text-[10px] font-medium uppercase tracking-wider ${
                                            product.countInStock > 5 ? 'bg-primary-50 text-primary-700' :
                                                product.countInStock > 0 ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-700'
                                        }`}>
                        {product.countInStock > 5 ? 'An toàn' : product.countInStock > 0 ? 'Sắp hết' : 'Hết hàng'}
                      </span>
                                    </div>
                                </td>
                                <td className="p-4 flex items-center justify-end gap-3">
                                    <button className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded transition-colors cursor-pointer" title="Chỉnh sửa">
                                        <Edit size={18} />
                                    </button>
                                    <button className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors cursor-pointer" title="Xóa">
                                        <Trash2 size={18} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminProductPage;