import { Link, useNavigate } from 'react-router-dom';
import { useCartStore } from '../../store/cartStore';
import { Trash2, ShoppingBag, ArrowRight, ShieldCheck, Ticket, ChevronLeft, AlertCircle } from 'lucide-react';
import Button from '../../components/common/Button';

export default function CartPage() {
    const navigate = useNavigate();
    const cartItems = useCartStore((state) => state.cartItems);
    const updateQuantity = useCartStore((state) => state.updateQuantity);
    const removeFromCart = useCartStore((state) => state.removeFromCart);

    const calculateSubTotal = () => {
        return cartItems.reduce((acc, item) => {
            const priceToUse = item.discountPrice > 0 ? item.discountPrice : item.price;
            return acc + priceToUse * item.qty;
        }, 0);
    };

    const formatPrice = (price) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
    };

    if (cartItems.length === 0) {
        return (
            <div className="bg-gray-50 min-h-[70vh] flex flex-col items-center justify-center p-4">
                <div className="w-24 h-24 bg-primary-50 rounded-full flex items-center justify-center mb-6">
                    <ShoppingBag size={48} className="text-primary-300" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Giỏ hàng của bạn đang trống</h2>
                <p className="text-gray-500 mb-8 max-w-md text-center">Hãy chọn thêm các sản phẩm EDC đỉnh cao để lấp đầy giỏ hàng nhé!</p>
                <Link to="/products">
                    <Button className="px-8 py-3 text-lg"><ChevronLeft size={20} /> Tiếp tục mua sắm</Button>
                </Link>
            </div>
        );
    }

    return (
        <div className="bg-gray-50 min-h-screen py-6 md:py-10 pb-32 md:pb-10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                {/* Header Giỏ hàng */}
                <div className="flex items-center justify-between mb-8">
                    <h1 className="text-2xl md:text-3xl font-bold text-gray-900 flex items-center gap-3">
                        Giỏ hàng <span className="text-lg font-medium text-gray-500 bg-gray-200 px-3 py-1 rounded-full">{cartItems.reduce((a, c) => a + c.qty, 0)}</span>
                    </h1>
                    <Link to="/products" className="hidden md:flex text-primary-600 hover:text-primary-700 font-medium items-center gap-1">
                        Tiếp tục mua sắm <ArrowRight size={18} />
                    </Link>
                </div>

                <div className="flex flex-col lg:flex-row gap-8 relative">

                    {/* BÊN TRÁI: DANH SÁCH SẢN PHẨM */}
                    <div className="lg:w-2/3 space-y-4">
                        {cartItems.map((item) => {
                            const priceToUse = item.discountPrice > 0 ? item.discountPrice : item.price;
                            const isMaxStock = item.qty >= item.countInStock;
                            const isLowStock = item.countInStock <= 5;

                            return (
                                <div key={item._id} className="bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col sm:flex-row gap-4 relative group">

                                    {/* Ảnh */}
                                    <Link to={`/product/${item.slug}`} className="w-24 h-24 sm:w-28 sm:h-28 flex-shrink-0 bg-gray-50 rounded-xl border border-gray-100 overflow-hidden relative">
                                        <img src={item.images[0]?.url || '/placeholder.jpg'} alt={item.name} className="w-full h-full object-cover hover:scale-110 transition-transform" />
                                        {/* Badge cháy hàng */}
                                        {isLowStock && (
                                            <div className="absolute bottom-0 left-0 w-full bg-red-500/90 text-white text-[10px] font-bold text-center py-0.5">
                                                Sắp hết hàng
                                            </div>
                                        )}
                                    </Link>

                                    {/* Thông tin */}
                                    <div className="flex-1 flex flex-col">
                                        <div className="pr-8">
                                            <Link to={`/product/${item.slug}`}>
                                                <h3 className="text-base sm:text-lg font-bold text-gray-800 hover:text-primary-600 transition-colors line-clamp-2 leading-tight">{item.name}</h3>
                                            </Link>
                                            <p className="text-xs text-gray-400 uppercase tracking-wider mt-1">{item.brand}</p>
                                        </div>

                                        <div className="flex items-end justify-between mt-auto pt-4">
                                            <div>
                                                <p className="font-bold text-primary-600 text-lg">{formatPrice(priceToUse)}</p>
                                                {item.discountPrice > 0 && <p className="text-xs text-gray-400 line-through">{formatPrice(item.price)}</p>}
                                            </div>

                                            {/* Bộ tăng giảm UX chuẩn */}
                                            <div className="flex flex-col items-end gap-1">
                                                <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden bg-white h-9 w-[100px]">
                                                    <button onClick={() => updateQuantity(item._id, item.qty - 1)} className="flex-1 hover:bg-gray-100 text-gray-600 font-bold h-full">-</button>
                                                    <input
                                                        type="number"
                                                        value={item.qty}
                                                        onChange={(e) => updateQuantity(item._id, e.target.value)}
                                                        className="w-10 text-center text-sm font-medium border-x border-gray-300 focus:outline-none h-full"
                                                    />
                                                    <button
                                                        onClick={() => updateQuantity(item._id, item.qty + 1)}
                                                        className={`flex-1 font-bold h-full ${isMaxStock ? 'bg-gray-100 text-gray-300 cursor-not-allowed' : 'hover:bg-gray-100 text-gray-600'}`}
                                                        disabled={isMaxStock}
                                                    >+</button>
                                                </div>
                                                {isMaxStock && <span className="text-[10px] text-red-500 font-medium flex items-center gap-1"><AlertCircle size={10}/> Tối đa số lượng</span>}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Nút xóa tinh tế */}
                                    <button onClick={() => removeFromCart(item._id)} className="absolute top-4 right-4 text-gray-400 hover:text-red-500 transition-colors p-1.5 hover:bg-red-50 rounded-md">
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            );
                        })}
                    </div>

                    {/* BÊN PHẢI: ORDER SUMMARY (Sticky trên Desktop, Fixed Bottom trên Mobile) */}
                    <div className="lg:w-1/3">
                        <div className="bg-white p-5 sm:p-6 rounded-t-3xl md:rounded-2xl shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] md:shadow-sm border border-gray-100 fixed bottom-0 left-0 w-full md:sticky md:top-24 z-40 md:z-auto">

                            {/* Khu vực Mã giảm giá (UX Placeholder) */}
                            <div className="hidden md:block mb-6 pb-6 border-b border-gray-100">
                                <h3 className="text-sm font-bold text-gray-700 flex items-center gap-2 mb-3"><Ticket size={16}/> Mã giảm giá</h3>
                                <div className="flex gap-2">
                                    <input type="text" placeholder="Nhập mã khuyến mãi..." className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
                                    <Button variant="outline" className="text-sm border-gray-300 text-gray-700">Áp dụng</Button>
                                </div>
                            </div>

                            <h2 className="hidden md:block text-lg font-bold text-gray-900 mb-4">Tóm tắt đơn hàng</h2>

                            <div className="hidden md:block space-y-3 mb-6 text-sm">
                                <div className="flex justify-between text-gray-600">
                                    <span>Tạm tính</span>
                                    <span className="font-medium text-gray-900">{formatPrice(calculateSubTotal())}</span>
                                </div>
                                <div className="flex justify-between text-gray-600">
                                    <span>Phí vận chuyển</span>
                                    <span className="italic">Tính ở bước sau</span>
                                </div>
                            </div>

                            {/* Cục tính tiền tổng (Responsive cho cả Mobile và Desktop) */}
                            <div className="flex flex-row md:flex-col justify-between items-center md:items-stretch gap-4 md:border-t md:border-gray-100 md:pt-4 mb-0 md:mb-6">
                                <div className="flex flex-col">
                                    <span className="text-xs md:text-sm font-bold text-gray-500 md:text-gray-900">Tổng thanh toán</span>
                                    <span className="text-xl md:text-2xl font-black text-primary-600">{formatPrice(calculateSubTotal())}</span>
                                    <p className="hidden md:block text-[10px] text-gray-400 mt-0.5">(Đã bao gồm VAT nếu có)</p>
                                </div>

                                <Button className="w-full md:w-auto py-3 md:py-4 px-8 text-base md:text-lg shadow-md md:shadow-primary-200" onClick={() => navigate('/shipping')}>
                                    Mua Hàng <ArrowRight size={18} className="hidden md:block ml-2" />
                                </Button>
                            </div>

                            <div className="hidden md:flex mt-4 items-start gap-2 bg-green-50 p-3 rounded-lg border border-green-100 text-green-800">
                                <ShieldCheck size={20} className="flex-shrink-0 mt-0.5" />
                                <p className="text-[11px] leading-relaxed">
                                    <span className="font-bold">An toàn 100%</span>. Trả hàng miễn phí 7 ngày.
                                </p>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}