import { Link } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import Button from './Button';
import { useCartStore } from '../../store/cartStore';

export default function ProductCard({ product }) {
    const addToCart = useCartStore((state) => state.addToCart);
    // Format tiền tệ
    const formatPrice = (price) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
    };

    // Tính phần trăm giảm giá
    const discountPercent = product.discountPrice > 0 && product.discountPrice < product.price
        ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
        : 0;

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300 group flex flex-col h-full relative">

            {/* BADGES (Nhãn) */}
            <div className="absolute top-3 left-3 z-10 flex flex-col gap-2">
                {product.isNewArrival && (
                    <span className="bg-blue-500 text-white text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider shadow-sm">Mới</span>
                )}
                {product.isFeatured && (
                    <span className="bg-amber-500 text-white text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider shadow-sm">Nổi bật</span>
                )}
            </div>

            {discountPercent > 0 && (
                <div className="absolute top-3 right-3 z-10 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-md shadow-sm">
                    -{discountPercent}%
                </div>
            )}

            {/* HÌNH ẢNH */}
            <Link to={`/product/${product.slug}`} className="relative h-48 sm:h-56 overflow-hidden block bg-gray-50">
                <img
                    src={product.images && product.images.length > 0 ? product.images[0].url : '/placeholder.jpg'}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
            </Link>

            {/* NỘI DUNG */}
            <div className="p-4 flex flex-col flex-grow">
                <Link to={`/product/${product.slug}`}>
                    <h3 className="font-semibold text-gray-800 hover:text-primary-600 transition-colors line-clamp-2 text-sm sm:text-base leading-snug">
                        {product.name}
                    </h3>
                </Link>

                <p className="text-xs text-gray-400 mt-1 uppercase tracking-wider">{product.brand}</p>

                <div className="mt-auto pt-3 flex items-end justify-between">
                    <div>
                        <p className="font-bold text-primary-600 text-lg">
                            {formatPrice(product.discountPrice > 0 ? product.discountPrice : product.price)}
                        </p>
                        {product.discountPrice > 0 && (
                            <p className="text-xs text-gray-400 line-through">
                                {formatPrice(product.price)}
                            </p>
                        )}
                    </div>
                </div>

                {/* NÚT THÊM VÀO GIỎ */}
                <Button
                    variant="primary"
                    className="w-full mt-4 py-2 text-sm"
                    disabled={product.countInStock === 0}
                    onClick={(e) => {
                        e.preventDefault(); // Chặn hành vi click link chuyển trang
                        addToCart(product, 1);
                    }}
                >
                    <ShoppingCart size={16} />
                    {product.countInStock > 0 ? 'Thêm vào giỏ' : 'Hết hàng'}
                </Button>
            </div>
        </div>
    );
}