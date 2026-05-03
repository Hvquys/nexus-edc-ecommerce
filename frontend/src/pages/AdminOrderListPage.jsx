import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useUserStore } from '../store/userStore';

function AdminOrderListPage() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const userInfo = useUserStore((state) => state.userInfo);
    const navigate = useNavigate();

    // Kiểm tra quyền Admin
    useEffect(() => {
        if (!userInfo || !userInfo.isAdmin) {
            navigate('/login');
        }
    }, [userInfo, navigate]);

    // Hàm lấy toàn bộ đơn hàng
    const fetchOrders = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/orders', {
                headers: { Authorization: `Bearer ${userInfo.token}` },
            });
            const data = await response.json();
            setOrders(data);
            setLoading(false);
        } catch (error) {
            console.error('Lỗi khi tải đơn hàng:', error);
            setLoading(false);
        }
    };

    useEffect(() => {
        if (userInfo && userInfo.isAdmin) {
            fetchOrders();
        }
    }, [userInfo]);

    // Hàm xử lý khi bấm nút "Giao hàng"
    const deliverHandler = async (id) => {
        if (window.confirm('Xác nhận đã giao đơn hàng này cho khách?')) {
            try {
                const response = await fetch(`http://localhost:5000/api/orders/${id}/deliver`, {
                    method: 'PUT',
                    headers: { Authorization: `Bearer ${userInfo.token}` },
                });

                if (response.ok) {
                    alert('Đã cập nhật trạng thái giao hàng!');
                    fetchOrders(); // Tải lại danh sách để thấy nút xanh
                } else {
                    alert('Có lỗi xảy ra khi cập nhật');
                }
            } catch (error) {
                alert('Không thể kết nối đến máy chủ');
            }
        }
    };

    if (loading) return <div className="text-center py-20 font-medium">Đang tải danh sách đơn hàng...</div>;

    return (
        <div className="min-h-screen bg-nx-bg py-10">
            <div className="max-w-6xl mx-auto px-4">

                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-2xl font-bold text-nx-text">Quản lý Đơn hàng</h1>
                </div>

                <div className="bg-nx-surface rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                            <tr className="bg-gray-50 text-nx-gray text-sm border-b">
                                <th className="p-4 font-medium">MÃ ĐƠN</th>
                                <th className="p-4 font-medium">NGƯỜI MUA</th>
                                <th className="p-4 font-medium">NGÀY ĐẶT</th>
                                <th className="p-4 font-medium">TỔNG TIỀN</th>
                                <th className="p-4 font-medium text-center">TRẠNG THÁI</th>
                                <th className="p-4 font-medium text-center">HÀNH ĐỘNG</th>
                            </tr>
                            </thead>
                            <tbody>
                            {orders.map((order) => (
                                <tr key={order._id} className="border-b hover:bg-gray-50 transition">
                                    <td className="p-4 text-sm font-medium text-nx-gray">{order._id.substring(0, 8)}...</td>
                                    {/* Dùng order.user?.name để tránh lỗi nếu user bị xóa khỏi DB */}
                                    <td className="p-4 text-sm font-medium">{order.user ? order.user.name : 'Khách ẩn danh'}</td>
                                    <td className="p-4 text-sm">{order.createdAt.substring(0, 10)}</td>
                                    <td className="p-4 text-sm text-nx-primary font-semibold">{order.totalPrice.toLocaleString('vi-VN')}đ</td>

                                    <td className="p-4 text-sm text-center">
                                        {order.isDelivered ? (
                                            <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-bold">Đã giao</span>
                                        ) : (
                                            <span className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded text-xs font-bold">Chờ xử lý</span>
                                        )}
                                    </td>

                                    <td className="p-4 text-sm text-center">
                                        <Link to="{`/order/${order._id}`}" className="bg-gray-200 text-nx-text px-3 py-1.5 rounded-md hover:bg-gray-300 transition mr-2 font-medium inline-block">
                                            Chi tiết
                                        </Link>


                                        {!order.isDelivered && (
                                            <button
                                                onClick={() => deliverHandler(order._id)}
                                                className="bg-nx-primary text-white px-3 py-1.5 rounded-md hover:bg-nx-primary-hover transition font-medium inline-block"
                                            >
                                                Giao xong
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default AdminOrderListPage;