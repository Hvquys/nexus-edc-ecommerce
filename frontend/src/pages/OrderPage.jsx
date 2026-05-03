import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useUserStore } from '../store/userStore';

function OrderPage() {
    const { id } = useParams(); // Lấy ID đơn hàng từ URL
    const [order, setOrder] = useState(null);
    const userInfo = useUserStore((state) => state.userInfo);

    useEffect(() => {
        const fetchOrder = async () => {
            try {
                const response = await fetch(`http://localhost:5000/api/orders/${id}`, {
                    headers: { Authorization: `Bearer ${userInfo.token}` },
                });
                const data = await response.json();
                setOrder(data);
            } catch (err) {
                console.error(err);
            }
        };
        fetchOrder();
    }, [id, userInfo]);

    if (!order) return <div className="text-center py-20">Đang tải hóa đơn...</div>;

    return (
        <div className="min-h-screen bg-nx-bg py-10">
            <div className="max-w-4xl mx-auto px-4">
                <h1 className="text-2xl font-bold text-nx-text mb-6">Mã đơn hàng: <span className="text-nx-primary">{order._id}</span></h1>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 flex flex-col gap-6">
                        {/* Thông tin vận chuyển */}
                        <div className="bg-nx-surface p-6 rounded-xl shadow-sm border border-gray-100">
                            <h2 className="font-bold text-lg mb-3 border-b pb-2 text-nx-text">Vận chuyển</h2>
                            <p><strong>Người nhận:</strong> {order.user.name} ({order.user.email})</p>
                            <p><strong>Địa chỉ:</strong> {order.shippingAddress.address}, {order.shippingAddress.city}</p>
                            <div className={`mt-4 p-3 rounded-lg text-sm ${order.isDelivered ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                {order.isDelivered ? `Đã giao vào ngày ${order.deliveredAt}` : 'Chờ vận chuyển'}
                            </div>
                        </div>

                        {/* Sản phẩm */}
                        <div className="bg-nx-surface p-6 rounded-xl shadow-sm border border-gray-100">
                            <h2 className="font-bold text-lg mb-3 border-b pb-2 text-nx-text">Sản phẩm</h2>
                            <div className="flex flex-col gap-4">
                                {order.orderItems.map((item, index) => (
                                    <div key={index} className="flex justify-between items-center">
                                        <div className="flex items-center gap-3">
                                            <img src={item.image} className="w-12 h-12 rounded border" alt="" />
                                            <span className="text-sm font-medium">{item.name}</span>
                                        </div>
                                        <span className="text-sm">{item.qty} x {item.price.toLocaleString()}đ</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Tổng kết */}
                    <div className="bg-nx-surface p-6 rounded-xl shadow-sm border border-gray-100 h-fit">
                        <h2 className="font-bold text-lg mb-4 border-b pb-2 text-nx-text">Tóm tắt đơn hàng</h2>
                        <div className="flex justify-between mb-2"><span>Tiền hàng:</span> <span>{order.itemsPrice.toLocaleString()}đ</span></div>
                        <div className="flex justify-between mb-2"><span>Phí ship:</span> <span>{order.shippingPrice.toLocaleString()}đ</span></div>
                        <div className="flex justify-between mt-4 pt-4 border-t font-bold text-xl text-nx-primary">
                            <span>Tổng cộng:</span> <span>{order.totalPrice.toLocaleString()}đ</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default OrderPage;