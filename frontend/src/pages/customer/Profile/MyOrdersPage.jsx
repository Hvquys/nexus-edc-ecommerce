import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, ChevronRight } from 'lucide-react';
import api from '../../../utils/api';
import toast from 'react-hot-toast';

export default function MyOrdersPage() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const { data } = await api.get('/orders/myorders');
                setOrders(data.data);
            } catch (error) {
                toast.error('Lỗi tải lịch sử đơn hàng', error);
            } finally {
                setLoading(false);
            }
        };
        fetchOrders();
    }, []);

    const formatPrice = (price) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

    if (loading) return <div className="p-20 text-center animate-pulse">Đang tải lịch sử đơn hàng...</div>;

    return (
        <div className="bg-gray-50 min-h-screen py-10">
            <div className="max-w-4xl mx-auto px-4">
                <h1 className="text-2xl font-bold text-gray-900 mb-8 flex items-center gap-3">
                    <Package className="text-primary-600" /> Đơn hàng của tôi
                </h1>

                {orders.length === 0 ? (
                    <div className="bg-white p-12 rounded-2xl text-center border shadow-sm">
                        <p className="text-gray-500 mb-6">Bạn chưa có đơn hàng nào.</p>
                        <Link to="/products" className="text-primary-600 font-bold hover:underline">Mua sắm ngay</Link>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {orders.map((order) => (
                            <div key={order._id} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                    <div>
                                        <div className="flex items-center gap-3 mb-1">
                                            <span className="font-bold text-gray-900">#{order._id.slice(-8).toUpperCase()}</span>
                                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                                                order.isPaid ? 'bg-green-100 text-green-600' : 'bg-amber-100 text-amber-600'
                                            }`}>
                                                {order.isPaid ? 'Đã thanh toán' : 'Chờ thanh toán'}
                                            </span>
                                        </div>
                                        <p className="text-xs text-gray-400">{new Date(order.createdAt).toLocaleDateString('vi-VN')}</p>
                                    </div>

                                    <div className="flex items-center justify-between md:justify-end gap-8">
                                        <div className="text-right">
                                            <p className="text-xs text-gray-400">Tổng cộng</p>
                                            <p className="font-bold text-primary-600">{formatPrice(order.totalPrice)}</p>
                                        </div>
                                        <Link
                                            to={`/order/${order._id}`}
                                            className="bg-gray-50 hover:bg-primary-50 p-2 rounded-full text-gray-400 hover:text-primary-600 transition-colors"
                                        >
                                            <ChevronRight size={24} />
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}