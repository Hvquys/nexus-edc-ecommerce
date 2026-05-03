import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUserStore } from '../store/userStore';

function AdminUserListPage() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const userInfo = useUserStore((state) => state.userInfo);
    const navigate = useNavigate();

    // Bảo vệ route: Chỉ Admin mới được vào
    useEffect(() => {
        if (!userInfo || !userInfo.isAdmin) {
            navigate('/login');
        }
    }, [userInfo, navigate]);

    // Hàm gọi API lấy danh sách
    const fetchUsers = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/users', {
                headers: { Authorization: `Bearer ${userInfo.token}` },
            });
            const data = await response.json();
            setUsers(data);
            setLoading(false);
        } catch (error) {
            console.error('Lỗi lấy danh sách user:', error);
            setLoading(false);
        }
    };

    useEffect(() => {
        if (userInfo && userInfo.isAdmin) {
            fetchUsers();
        }
    }, [userInfo]);

    // Hàm Xóa người dùng
    const deleteHandler = async (id, name) => {
        if (window.confirm(`Bạn có chắc chắn muốn xóa tài khoản của khách hàng "${name}"?`)) {
            try {
                const response = await fetch(`http://localhost:5000/api/users/${id}`, {
                    method: 'DELETE',
                    headers: { Authorization: `Bearer ${userInfo.token}` },
                });

                if (response.ok) {
                    alert('Đã xóa người dùng!');
                    fetchUsers(); // Tải lại bảng sau khi xóa
                } else {
                    const data = await response.json();
                    alert(data.message || 'Có lỗi xảy ra');
                }
            } catch (error) {
                alert('Không kết nối được tới máy chủ');
            }
        }
    };

    if (loading) return <div className="text-center py-20 font-medium">Đang tải danh sách người dùng...</div>;

    return (
        <div className="min-h-screen bg-nx-bg py-10">
            <div className="max-w-6xl mx-auto px-4">

                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-2xl font-bold text-nx-text">Quản lý Khách hàng</h1>
                </div>

                <div className="bg-nx-surface rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                            <tr className="bg-gray-50 text-nx-gray text-sm border-b">
                                <th className="p-4 font-medium">ID</th>
                                <th className="p-4 font-medium">TÊN</th>
                                <th className="p-4 font-medium">EMAIL</th>
                                <th className="p-4 font-medium text-center">VAI TRÒ</th>
                                <th className="p-4 font-medium text-center">HÀNH ĐỘNG</th>
                            </tr>
                            </thead>
                            <tbody>
                            {users.map((user) => (
                                <tr key={user._id} className="border-b hover:bg-gray-50 transition">
                                    <td className="p-4 text-sm font-medium text-nx-gray">{user._id.substring(0, 8)}...</td>
                                    <td className="p-4 text-sm font-medium">{user.name}</td>
                                    <td className="p-4 text-sm text-nx-primary"><a href={`mailto:${user.email}`}>{user.email}</a></td>

                                    <td className="p-4 text-sm text-center">
                                        {user.isAdmin ? (
                                            <span className="bg-indigo-100 text-indigo-700 px-2 py-1 rounded text-xs font-bold">Admin</span>
                                        ) : (
                                            <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs font-medium">Khách hàng</span>
                                        )}
                                    </td>

                                    <td className="p-4 text-sm text-center">
                                        {/* Không hiện nút xóa nếu người đó là Admin (hoặc chính mình) */}
                                        {!user.isAdmin && (
                                            <button
                                                onClick={() => deleteHandler(user._id, user.name)}
                                                className="bg-red-50 text-red-600 px-3 py-1.5 rounded-md hover:bg-red-100 transition font-medium"
                                            >
                                                Xóa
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

export default AdminUserListPage;