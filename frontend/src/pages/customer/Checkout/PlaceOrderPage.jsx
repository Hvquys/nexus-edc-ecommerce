import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCartStore } from '../../../store/cartStore';
import { useCheckoutStore } from '../../../store/checkoutStore';
import CheckoutSteps from '../../../components/common/CheckoutSteps';
import Button from '../../../components/common/Button';
import api from '../../../utils/api';
import toast from 'react-hot-toast';
import { MapPin, CreditCard, ShoppingBag, Info } from 'lucide-react';

export default function PlaceOrderPage() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [isPlaced, setIsPlaced] = useState(false);

    const { cartItems, clearCart } = useCartStore();
    const { shippingAddress, paymentMethod } = useCheckoutStore();

    // Tính toán tiền bạc phía Frontend để hiển thị
    const itemsPrice = cartItems.reduce((acc, item) => acc + (item.discountPrice > 0 ? item.discountPrice : item.price) * item.qty, 0);
    const shippingPrice = itemsPrice >= 1500000 ? 0 : 30000;
    const totalPrice = itemsPrice + shippingPrice;

    useEffect(() => {
        // Chỉ chuyển hướng về giỏ hàng nếu chưa đặt hàng thành công (isPlaced === false)
        if (!isPlaced) {
            if (!shippingAddress.receiverName) {
                navigate('/shipping');
            } else if (cartItems.length === 0) {
                navigate('/cart');
            }
        }
    }, [shippingAddress, cartItems, navigate, isPlaced]);

    const placeOrderHandler = async () => {
        try {
            setLoading(true);
            // Chuẩn bị dữ liệu khớp với Order Schema của Backend
            const orderData = {
                orderItems: cartItems.map(item => ({
                    name: item.name,
                    qty: item.qty,
                    // FIX LỖI CRASH: Kiểm tra mảng ảnh an toàn
                    image: item.images?.[0]?.url || '/placeholder.jpg',
                    price: item.discountPrice > 0 ? item.discountPrice : item.price,
                    product: item._id
                })),
                shippingAddress,
                paymentMethod,
            };

            const { data } = await api.post('/orders', orderData);
            setIsPlaced(true);

            toast.success('Đặt hàng thành công!');
            clearCart();
            navigate(`/order/${data.data._id}`);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Lỗi đặt hàng');
        } finally {
            setLoading(false);
        }
    };

    const formatPrice = (price) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

    return (
        <div className="bg-gray-50 min-h-screen py-10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <CheckoutSteps step1 step2 step3 />

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* CỘT TRÁI: REVIEW THÔNG TIN */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* 1. Địa chỉ */}
                        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                <MapPin className="text-primary-600" size={20}/> Thông tin nhận hàng
                            </h3>
                            <div className="text-gray-600 space-y-1">
                                <p><span className="font-bold text-gray-800">{shippingAddress.receiverName}</span> | {shippingAddress.phone}</p>
                                <p>{shippingAddress.detail}, {shippingAddress.ward}, {shippingAddress.district}, {shippingAddress.province}</p>
                            </div>
                        </div>

                        {/* 2. Thanh toán */}
                        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                <CreditCard className="text-primary-600" size={20}/> Phương thức thanh toán
                            </h3>
                            <p className="text-gray-600 font-medium">{paymentMethod === 'COD' ? 'Thanh toán khi nhận hàng (COD)' : 'Chuyển khoản Ngân hàng (VietQR)'}</p>
                        </div>

                        {/* 3. Sản phẩm */}
                        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                            <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                                <ShoppingBag className="text-primary-600" size={20}/> Sản phẩm đặt mua
                            </h3>
                            <div className="divide-y divide-gray-100">
                                {cartItems.map((item) => (
                                    <div key={item._id} className="py-4 flex gap-4">
                                        {/* FIX LỖI CRASH: Render ảnh an toàn */}
                                        <img src={item.images?.[0]?.url || '/placeholder.jpg'} alt={item.name} className="w-16 h-16 object-cover rounded-lg border" />
                                        <div className="flex-1">
                                            <Link to={`/product/${item.slug}`} className="text-sm font-bold text-gray-800 line-clamp-1 hover:text-primary-600">{item.name}</Link>
                                            <p className="text-xs text-gray-500 mt-1">{item.qty} x {formatPrice(item.discountPrice > 0 ? item.discountPrice : item.price)}</p>
                                        </div>
                                        <p className="text-sm font-bold text-gray-900">
                                            {formatPrice((item.discountPrice > 0 ? item.discountPrice : item.price) * item.qty)}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* CỘT PHẢI: TỔNG TIỀN & ĐẶT HÀNG */}
                    <div className="lg:col-span-1">
                        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-lg sticky top-24">
                            <h3 className="text-xl font-bold text-gray-900 mb-6 pb-4 border-b border-gray-100">Tóm tắt đơn hàng</h3>

                            <div className="space-y-4 mb-6 text-sm">
                                <div className="flex justify-between text-gray-600">
                                    <span>Tạm tính ({cartItems.reduce((a,c) => a + c.qty, 0)} sản phẩm)</span>
                                    <span className="font-medium text-gray-900">{formatPrice(itemsPrice)}</span>
                                </div>
                                <div className="flex justify-between text-gray-600">
                                    <span>Phí vận chuyển</span>
                                    <span className="font-medium text-gray-900">{shippingPrice === 0 ? 'Miễn phí' : formatPrice(shippingPrice)}</span>
                                </div>
                                {shippingPrice > 0 && (
                                    <div className="flex items-start gap-2 bg-blue-50 p-3 rounded-lg text-[11px] text-blue-700">
                                        <Info size={14} className="mt-0.5 flex-shrink-0"/>
                                        Mua thêm {formatPrice(1500000 - itemsPrice)} để được Miễn phí vận chuyển.
                                    </div>
                                )}
                            </div>

                            <div className="border-t border-gray-100 pt-4 mb-8 flex justify-between items-end">
                                <span className="font-bold text-gray-900 uppercase">Tổng thanh toán</span>
                                <span className="text-2xl font-black text-primary-600">{formatPrice(totalPrice)}</span>
                            </div>

                            <Button disabled={loading} onClick={placeOrderHandler} className="w-full py-4 text-lg shadow-md shadow-primary-200">
                                {loading ? 'Đang xử lý...' : 'Xác nhận Đặt hàng'}
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}