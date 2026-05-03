import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useUserStore } from '../store/userStore';

function ProfilePage() {
    const [orders, setOrders] = useState([]);
    const userInfo = useUserStore((state) => state.userInfo);
    const logout = useUserStore((state) => state.logout);
    const navigate = useNavigate();

    // Đẩy khách ra khỏi trang nếu chưa đăng nhập
    useEffect(() => {
        if (!userInfo) {
            navigate('/login');
        }
    }, [userInfo, navigate]);

    // Lấy lịch sử đơn hàng
    useEffect(() => {
        const fetchMyOrders = async () => {
            try {
                const response = await fetch('http://localhost:5000/api/orders/mine', {
                    headers: { Authorization: `Bearer ${userInfo.token}` },
                });
                if (response.ok) {
                    const data = await response.json();
                    setOrders(data);
                }
            } catch (err) {
                console.error('Lỗi khi lấy lịch sử đơn hàng', err);
            }
        };

        if (userInfo) {
            fetchMyOrders();
        }
    }, [userInfo]);

    const logoutHandler = () => {
        logout();
        navigate('/login');
    };

    if (!userInfo) return null;

    return (
        <div className="min-h-screen bg-nx-bg py-10">
            <div className="max-w-6xl mx-auto px-4">

                {/* Header điều hướng nhanh */}
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-2xl font-bold text-nx-text">Hồ sơ cá nhân</h1>
                    <Link to="/" className="text-nx-primary hover:underline">&larr; Về trang chủ</Link>
                </div>

                <div className="flex flex-col lg:flex-row gap-8">

                    {/* CỘT TRÁI: THÔNG TIN TÀI KHOẢN */}
                    <div className="w-full lg:w-1/3">
                        <div className="bg-nx-surface p-6 rounded-xl shadow-sm border border-gray-100">
                            <div className="w-20 h-20 bg-nx-primary text-white rounded-full flex items-center justify-center text-3xl font-bold mb-4 mx-auto">
                                {userInfo.name.charAt(0).toUpperCase()}
                            </div>
                            <h2 className="text-center text-xl font-bold text-nx-text mb-1">{userInfo.name}</h2>
                            <p className="text-center text-nx-gray mb-6">{userInfo.email}</p>

                            <div className="border-t pt-4">
                                <p className="text-sm text-nx-text mb-2">
                                    <span className="font-medium text-nx-gray">Phân quyền:</span> {userInfo.isAdmin ? 'Quản trị viên' : 'Khách hàng'}
                                </p>
                                <button
                                    onClick={logoutHandler}
                                    className="w-full mt-4 bg-red-50 text-red-500 py-2 rounded-lg font-medium hover:bg-red-100 transition"
                                >
                                    Đăng xuất
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* CỘT PHẢI: LỊCH SỬ ĐƠN HÀNG */}
                    <div className="w-full lg:w-2/3">
                        <div className="bg-nx-surface p-6 rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                            <h2 className="text-xl font-bold text-nx-text mb-6">Lịch sử đơn hàng ({orders.length})</h2>

                            {orders.length === 0 ? (
                                <div className="text-center py-10 bg-gray-50 rounded-lg">
                                    <p className="text-nx-gray mb-4">Bạn chưa có đơn hàng nào.</p>
                                    <Link to="/" className="bg-nx-primary text-white px-6 py-2 rounded-lg hover:bg-nx-primary-hover">Mua sắm ngay</Link>
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                        <tr className="bg-gray-50 text-nx-gray text-sm border-b">
                                            <th className="p-3 font-medium">MÃ ĐƠN</th>
                                            <th className="p-3 font-medium">NGÀY ĐẶT</th>
                                            <th className="p-3 font-medium">TỔNG TIỀN</th>
                                            <th className="p-3 font-medium">TRẠNG THÁI</th>
                                            <th className="p-3 font-medium"></th>
                                        </tr>
                                        </thead>
                                        <tbody>
                                        {orders.map((order) => (
                                            <tr key={order._id} className="border-b hover:bg-gray-50 transition">
                                                <td className="p-3 text-sm font-medium">{order._id.substring(0, 8)}...</td>
                                                <td className="p-3 text-sm">{order.createdAt.substring(0, 10)}</td>
                                                <td className="p-3 text-sm font-medium">{order.totalPrice.toLocaleString()}đ</td>
                                                <td className="p-3 text-sm">
                                                    {order.isDelivered ? (
                                                        <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-medium">Đã giao</span>
                                                    ) : (
                                                        <span className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded text-xs font-medium">Đang xử lý</span>
                                                    )}
                                                </td>
                                                <td className="p-3 text-sm text-right">
                                                    <Link to={`/order/${order._id}`} className="text-nx-primary hover:underline font-medium">
                                                        Chi tiết
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}

export default ProfilePage;