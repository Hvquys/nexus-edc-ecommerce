import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ChevronRight, ShoppingCart, ShieldCheck, Truck, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../utils/api.js';
import Button from '../../components/common/Button';
import { useCartStore } from '../../store/cartStore';

export default function ProductDetailPage() {
    const { slug } = useParams(); // Lấy slug từ thanh địa chỉ URL
    const [product, setProduct] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    // State quản lý ảnh đang hiển thị to (Gallery)
    const [activeImage, setActiveImage] = useState('');
    const [quantity, setQuantity] = useState(1);

    const addToCart = useCartStore((state) => state.addToCart);

    useEffect(() => {
        const fetchProductDetail = async () => {
            try {
                const { data } = await api.get(`/products/${slug}`);
                setProduct(data.data);
                // Set ảnh đầu tiên làm ảnh mặc định
                if (data.data.images && data.data.images.length > 0) {
                    setActiveImage(data.data.images[0].url);
                }
            } catch (error) {
                toast.error('Không tìm thấy sản phẩm này', error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchProductDetail();
    }, [slug]);

    const formatPrice = (price) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
    };

    if (isLoading) return <div className="min-h-screen flex items-center justify-center"><div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div></div>;
    if (!product) return <div className="min-h-screen flex items-center justify-center flex-col gap-4"><p className="text-xl text-gray-600">Sản phẩm không tồn tại</p><Link to="/"><Button>Về trang chủ</Button></Link></div>;

    const isDiscounted = product.discountPrice > 0 && product.discountPrice < product.price;
    const currentPrice = isDiscounted ? product.discountPrice : product.price;

    return (
        <div className="bg-gray-50 min-h-screen py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                {/* 1. BREADCRUMB */}
                <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6 overflow-x-auto whitespace-nowrap pb-2">
                    <Link to="/" className="hover:text-primary-600 flex items-center gap-1"><ArrowLeft size={16}/> Trang chủ</Link>
                    <ChevronRight size={16} className="text-gray-400" />
                    <span className="hover:text-primary-600 cursor-pointer">{product.category?.name || 'Danh mục'}</span>
                    <ChevronRight size={16} className="text-gray-400" />
                    <span className="text-gray-800 font-medium truncate">{product.name}</span>
                </nav>

                {/* 2. KHU VỰC CHÍNH: ẢNH & THÔNG TIN */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 md:p-8 flex flex-col md:flex-row gap-8 lg:gap-12">

                    {/* BÊN TRÁI: Gallery Ảnh */}
                    <div className="w-full md:w-1/2 flex flex-col gap-4">
                        <div className="aspect-square rounded-xl overflow-hidden bg-gray-100 border border-gray-100">
                            <img src={activeImage || '/placeholder.jpg'} alt={product.name} className="w-full h-full object-cover" />
                        </div>
                        {/* Thumbnail nhỏ */}
                        <div className="flex gap-3 overflow-x-auto pb-2">
                            {product.images?.map((img, index) => (
                                <button
                                    key={index}
                                    onClick={() => setActiveImage(img.url)}
                                    className={`w-20 h-20 rounded-lg overflow-hidden border-2 flex-shrink-0 transition-all ${activeImage === img.url ? 'border-primary-500 opacity-100' : 'border-transparent opacity-60 hover:opacity-100'}`}
                                >
                                    <img src={img.url} alt={`thumb-${index}`} className="w-full h-full object-cover" />
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* BÊN PHẢI: Thông số & Mua hàng */}
                    <div className="w-full md:w-1/2 flex flex-col">
                        <span className="text-xs font-bold uppercase tracking-wider text-primary-600 mb-2">{product.brand}</span>
                        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 leading-tight mb-4">{product.name}</h1>

                        {/* Giá */}
                        <div className="flex items-end gap-3 mb-6 bg-gray-50 p-4 rounded-xl border border-gray-100">
                            <span className="text-3xl font-bold text-primary-600">{formatPrice(currentPrice)}</span>
                            {isDiscounted && (
                                <span className="text-lg text-gray-400 line-through mb-1">{formatPrice(product.price)}</span>
                            )}
                            {isDiscounted && (
                                <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded mb-2 ml-2">
                                    Giảm {Math.round(((product.price - product.discountPrice) / product.price) * 100)}%
                                </span>
                            )}
                        </div>

                        {/* Chọn số lượng & Nút Mua */}
                        <div className="mb-8">
                            <p className="text-sm font-medium text-gray-700 mb-3">
                                Tình trạng: <span className={product.countInStock > 0 ? "text-green-600 font-bold" : "text-red-500 font-bold"}>
                                    {product.countInStock > 0 ? `Còn ${product.countInStock} sản phẩm` : 'Hết hàng'}
                                </span>
                            </p>

                            <div className="flex items-stretch gap-4">
                                {/* Tăng giảm số lượng */}
                                <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden bg-white">
                                    <button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="px-4 py-3 hover:bg-gray-100 font-bold text-gray-600 disabled:opacity-50" disabled={product.countInStock === 0}>-</button>
                                    <span className="px-4 font-medium text-gray-800 w-12 text-center">{quantity}</span>
                                    <button onClick={() => setQuantity(q => Math.min(product.countInStock, q + 1))} className="px-4 py-3 hover:bg-gray-100 font-bold text-gray-600 disabled:opacity-50" disabled={product.countInStock === 0}>+</button>
                                </div>

                                <Button className="flex-1 py-3 text-lg shadow-md shadow-primary-200" disabled={product.countInStock === 0} onClick={() => addToCart(product, quantity)}>
                                    <ShoppingCart size={20}/> Thêm vào giỏ
                                </Button>
                            </div>
                        </div>

                        {/* Cam kết */}
                        <div className="grid grid-cols-2 gap-4 border-t border-gray-100 pt-6 mt-auto">
                            <div className="flex items-start gap-2">
                                <ShieldCheck className="text-primary-500 mt-0.5" size={20} />
                                <p className="text-sm text-gray-600">Bảo hành chính hãng 12 tháng</p>
                            </div>
                            <div className="flex items-start gap-2">
                                <Truck className="text-primary-500 mt-0.5" size={20} />
                                <p className="text-sm text-gray-600">Giao hàng siêu tốc trong 2H</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 3. MÔ TẢ CHI TIẾT */}
                <div className="mt-8 bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-10">
                    <h2 className="text-xl font-bold text-gray-900 mb-6 pb-2 border-b border-gray-100">Chi tiết sản phẩm</h2>
                    <div className="prose max-w-none text-gray-600 whitespace-pre-wrap leading-relaxed">
                        {product.description}
                    </div>

                    {product.subDescription && (
                        <div className="mt-8 pt-6 border-t border-gray-100">
                            <h3 className="text-lg font-bold text-gray-800 mb-4">Thông số kỹ thuật</h3>
                            <div className="prose max-w-none text-gray-600 whitespace-pre-wrap bg-gray-50 p-6 rounded-xl border border-gray-200">
                                {product.subDescription}
                            </div>
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
}