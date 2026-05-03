import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useUserStore } from '../store/userStore';

function AdminProductPage() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const userInfo = useUserStore((state) => state.userInfo);
    const navigate = useNavigate();

    // BẢO VỆ ROUTE: Đuổi ra ngoài nếu không phải Admin
    useEffect(() => {
        if (!userInfo || !userInfo.isAdmin) {
            navigate('/login');
        }
    }, [userInfo, navigate]);

    // 1. Hàm lấy danh sách sản phẩm
    const fetchProducts = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/products');
            const data = await response.json();
            setProducts(data);
            setLoading(false);
        } catch (error) {
            console.error('Lỗi khi lấy dữ liệu:', error);
            setLoading(false);
        }
    };

    // Tự động gọi hàm lấy danh sách khi mở trang
    useEffect(() => {
        if (userInfo && userInfo.isAdmin) {
            fetchProducts();
        }
    }, [userInfo]);

    // 2. Hàm XÓA sản phẩm
    const deleteHandler = async (id) => {
        if (window.confirm('Bạn có chắc chắn muốn xóa sản phẩm này vĩnh viễn?')) {
            try {
                const response = await fetch(`http://localhost:5000/api/products/${id}`, {
                    method: 'DELETE',
                    headers: {
                        Authorization: `Bearer ${userInfo.token}`, // Kẹp thẻ Admin vào
                    },
                });

                if (response.ok) {
                    alert('Xóa thành công!');
                    fetchProducts(); // Load lại danh sách mới để cập nhật giao diện
                } else {
                    const data = await response.json();
                    alert(data.message || 'Lỗi khi xóa');
                }
            } catch (error) {
                alert('Không thể kết nối đến máy chủ');
            }
        }
    };

    // 3. Hàm TẠO SẢN PHẨM MẪU (Nháp)
    const createProductHandler = async () => {
        if (window.confirm('Tạo một sản phẩm mẫu mới?')) {
            try {
                const response = await fetch('http://localhost:5000/api/products', {
                    method: 'POST',
                    headers: {
                        Authorization: `Bearer ${userInfo.token}`,
                    },
                });

                if (response.ok) {
                    const data = await response.json();
                    // Chuyển sang trang Edit (ta sẽ làm trang này ở bước tiếp theo)
                    navigate(`/admin/product/${data._id}/edit`);
                } else {
                    const data = await response.json();
                    alert(data.message || 'Lỗi khi tạo sản phẩm');
                }
            } catch (error) {
                alert('Không thể kết nối đến máy chủ');
            }
        }
    };

    if (loading) return <div className="text-center py-20 font-medium">Đang tải dữ liệu...</div>;

    return (
        <div className="min-h-screen bg-nx-bg py-10">
            <div className="max-w-6xl mx-auto px-4">

                {/* Tiêu đề & Nút Tạo mới */}
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-2xl font-bold text-nx-text">Quản lý Sản phẩm</h1>
                    <button
                        onClick={createProductHandler}
                        className="bg-nx-primary text-white px-5 py-2 rounded-lg font-bold hover:bg-nx-primary-hover transition"
                    >
                        + Tạo sản phẩm
                    </button>
                </div>

                {/* Bảng danh sách */}
                <div className="bg-nx-surface rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                            <tr className="bg-gray-50 text-nx-gray text-sm border-b">
                                <th className="p-4 font-medium">ID</th>
                                <th className="p-4 font-medium">TÊN SẢN PHẨM</th>
                                <th className="p-4 font-medium">GIÁ</th>
                                <th className="p-4 font-medium">DANH MỤC</th>
                                <th className="p-4 font-medium text-center">HÀNH ĐỘNG</th>
                            </tr>
                            </thead>
                            <tbody>
                            {products.map((product) => (
                                <tr key={product._id} className="border-b hover:bg-gray-50 transition">
                                    <td className="p-4 text-sm font-medium text-nx-gray">{product._id.substring(0, 8)}...</td>
                                    <td className="p-4 text-sm font-medium">{product.name}</td>
                                    <td className="p-4 text-sm text-nx-primary font-semibold">{product.price.toLocaleString('vi-VN')}đ</td>
                                    <td className="p-4 text-sm">{product.category}</td>
                                    <td className="p-4 text-sm text-center">
                                        <Link
                                            to={`/admin/product/${product._id}/edit`}
                                            className="bg-gray-200 text-nx-text px-3 py-1.5 rounded-md hover:bg-gray-300 transition mr-2 font-medium"
                                        >
                                            Sửa
                                        </Link>
                                        <button
                                            onClick={() => deleteHandler(product._id)}
                                            className="bg-red-50 text-red-600 px-3 py-1.5 rounded-md hover:bg-red-100 transition font-medium"
                                        >
                                            Xóa
                                        </button>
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

export default AdminProductPage;