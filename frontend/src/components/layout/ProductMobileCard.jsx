import { Edit2, Trash2 } from 'lucide-react';

export default function ProductMobileCard({ product, onEdit, onDelete }) {
    const formatPrice = (price) =>
        new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

    return (
        <div className="bg-white border border-gray-100 rounded-xl p-4 mb-3 shadow-sm active:bg-gray-50 transition-colors">
            <div className="flex gap-4">
                {/* Ảnh sản phẩm */}
                <img
                    src={product.images?.[0]?.url || '/placeholder.png'}
                    alt={product.name}
                    className="w-20 h-20 rounded-lg object-cover bg-gray-50 border border-gray-100"
                />

                {/* Thông tin chính */}
                <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                        <p className="text-[10px] text-gray-400 uppercase font-semibold tracking-wider">
                            {product.brand}
                        </p>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                            product.countInStock < 10 ? 'bg-amber-50 text-amber-600' : 'bg-gray-50 text-gray-500'
                        }`}>
                            Kho: {product.countInStock}
                        </span>
                    </div>
                    <h4 className="text-sm font-bold text-gray-900 truncate mb-1">
                        {product.name}
                    </h4>
                    <p className="text-xs text-gray-500 mb-2 truncate">
                        {product.category?.name || 'Chưa phân loại'}
                    </p>
                    <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-green-600">
                            {formatPrice(product.discountPrice || product.price)}
                        </span>

                        {/* Nhóm nút thao tác nhanh */}
                        <div className="flex gap-2">
                            <button
                                onClick={() => onEdit(product)}
                                className="p-2 text-blue-600 bg-blue-50 rounded-lg"
                            >
                                <Edit2 size={16} />
                            </button>
                            <button
                                onClick={() => onDelete(product)}
                                className="p-2 text-red-500 bg-red-50 rounded-lg"
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}