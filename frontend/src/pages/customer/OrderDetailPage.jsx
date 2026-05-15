import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle, Clock, Package, MapPin, CreditCard, ChevronLeft } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function OrderDetailPage() {
    const { id } = useParams();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);

    // THÔNG TIN NGÂN HÀNG CỦA BẠN (Cấu hình VietQR)
    const MY_BANK = {
        BANK_ID: 'ICB', // Viết tắt ngân hàng (VD: ICB là Vietinbank, VCB là Vietcombank)
        ACCOUNT_NO: '102872456789', // Số tài khoản của bạn
        ACCOUNT_NAME: 'NGUYEN VAN ADMIN' // Tên chủ tài khoản (Viết hoa không dấu)
    };

    useEffect(() => {
        const fetchOrder = async () => {
            try {
                const { data } = await api.get(`/orders/${id}`);
                setOrder(data.data);
            } catch (error) {
                toast.error('Không tìm thấy đơn hàng', error);
            } finally {
                setLoading(false);
            }
        };
        fetchOrder();
    }, [id]);

    const formatPrice = (price) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

    if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div></div>;
    if (!order) return <div className="text-center py-20">Đơn hàng không tồn tại. <Link to="/" className="text-primary-600">Về trang chủ</Link></div>;

    // Sinh link mã QR động từ VietQR
    const qrUrl = `https://img.vietqr.io/image/${MY_BANK.BANK_ID}-${MY_BANK.ACCOUNT_NO}-compact2.png?amount=${order.totalPrice}&addInfo=NEXUS ${order._id.slice(-6)}&accountName=${MY_BANK.ACCOUNT_NAME}`;

    return (
        <div className="bg-gray-50 min-h-screen py-10">
            <div className="max-w-5xl mx-auto px-4 sm:px-6">

                <Link to="/profile/orders" className="flex items-center gap-2 text-gray-500 hover:text-primary-600 mb-6 transition-colors">
                    <ChevronLeft size={20} /> Trở lại lịch sử đơn hàng
                </Link>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* CỘT TRÁI: CHI TIẾT SẢN PHẨM & TRẠNG THÁI */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* 1. Card Trạng thái */}
                        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500 uppercase tracking-wider font-bold">Mã đơn hàng</p>
                                <h2 className="text-xl font-black text-gray-900">#{order._id.slice(-8).toUpperCase()}</h2>
                            </div>
                            <div className="text-right">
                                <span className={`px-4 py-2 rounded-full text-xs font-bold uppercase ${
                                    order.status === 'Delivered' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                                }`}>
                                    {order.status === 'Pending' ? 'Đang chờ xử lý' : order.status}
                                </span>
                                <p className="text-xs text-gray-400 mt-2">Ngày đặt: {new Date(order.createdAt).toLocaleDateString('vi-VN')}</p>
                            </div>
                        </div>

                        {/* 2. Danh sách sản phẩm */}
                        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                            <div className="p-6 border-b border-gray-100 flex items-center gap-2 font-bold text-gray-800">
                                <Package size={20} className="text-primary-600"/> Sản phẩm đã đặt
                            </div>
                            <div className="divide-y divide-gray-100">
                                {order.orderItems.map((item, index) => (
                                    <div key={index} className="p-6 flex gap-4">
                                        <img src={item.image} alt={item.name} className="w-16 h-16 object-cover rounded-lg border" />
                                        <div className="flex-1">
                                            <h4 className="text-sm font-bold text-gray-800 line-clamp-2">{item.name}</h4>
                                            <p className="text-xs text-gray-500 mt-1">{item.qty} x {formatPrice(item.price)}</p>
                                        </div>
                                        <p className="font-bold text-gray-900">{formatPrice(item.qty * item.price)}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* 3. Địa chỉ & Thanh toán */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                                <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2"><MapPin size={18} className="text-primary-600"/> Giao hàng tới</h3>
                                <div className="text-sm text-gray-600 space-y-1">
                                    <p className="font-bold text-gray-800">{order.shippingAddress.receiverName}</p>
                                    <p>{order.shippingAddress.phone}</p>
                                    <p>{order.shippingAddress.detail}, {order.shippingAddress.ward}, {order.shippingAddress.district}, {order.shippingAddress.province}</p>
                                </div>
                            </div>
                            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                                <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2"><CreditCard size={18} className="text-primary-600"/> Thanh toán</h3>
                                <p className="text-sm text-gray-700 font-medium">Phương thức: {order.paymentMethod}</p>
                                <div className="mt-3">
                                    {order.isPaid ? (
                                        <span className="flex items-center gap-1 text-green-600 text-sm font-bold bg-green-50 px-3 py-1 rounded-full w-fit">
                                            <CheckCircle size={16}/> Đã thanh toán
                                        </span>
                                    ) : (
                                        <span className="flex items-center gap-1 text-amber-600 text-sm font-bold bg-amber-50 px-3 py-1 rounded-full w-fit">
                                            <Clock size={16}/> Chưa thanh toán
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* CỘT PHẢI: THANH TOÁN (VIETQR) & TỔNG TIỀN */}
                    <div className="lg:col-span-1 space-y-6">

                        {/* HIỂN THỊ MÃ QR NẾU LÀ VIETQR VÀ CHƯA THANH TOÁN */}
                        {order.paymentMethod === 'VietQR' && !order.isPaid && (
                            <div className="bg-white p-6 rounded-3xl border-2 border-primary-100 shadow-xl text-center">
                                <h3 className="font-bold text-gray-900 mb-2">Quét mã để thanh toán</h3>
                                <p className="text-xs text-gray-500 mb-4">Sử dụng App Ngân hàng hoặc Ví điện tử để quét mã</p>

                                <div className="bg-gray-50 p-4 rounded-2xl mb-4 border border-gray-100">
                                    <img src={qrUrl} alt="VietQR Payment" className="w-full h-auto mx-auto" />
                                </div>

                                <div className="text-left bg-primary-50 p-3 rounded-xl space-y-1 border border-primary-100">
                                    <p className="text-[10px] text-primary-600 font-bold uppercase">Nội dung chuyển khoản:</p>
                                    <p className="text-sm font-black text-primary-800">NEXUS {order._id.slice(-6).toUpperCase()}</p>
                                </div>
                            </div>
                        )}

                        {/* Tổng kết tiền */}
                        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                            <h3 className="font-bold text-gray-900 mb-6 pb-2 border-b">Tổng đơn hàng</h3>
                            <div className="space-y-4 text-sm">
                                <div className="flex justify-between text-gray-500">
                                    <span>Tạm tính</span>
                                    <span>{formatPrice(order.itemsPrice)}</span>
                                </div>
                                <div className="flex justify-between text-gray-500">
                                    <span>Phí vận chuyển</span>
                                    <span>{order.shippingPrice === 0 ? 'Miễn phí' : formatPrice(order.shippingPrice)}</span>
                                </div>
                                <div className="pt-4 border-t border-gray-100 flex justify-between items-end">
                                    <span className="font-bold text-gray-900">TỔNG CỘNG</span>
                                    <span className="text-xl font-black text-primary-600">{formatPrice(order.totalPrice)}</span>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
}