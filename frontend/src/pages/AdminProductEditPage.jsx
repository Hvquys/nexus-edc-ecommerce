import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useUserStore } from '../store/userStore';

function AdminProductEditPage() {
    const { id: productId } = useParams(); // Lấy ID sản phẩm từ trên thanh địa chỉ (URL)
    const navigate = useNavigate();
    const userInfo = useUserStore((state) => state.userInfo);

    // State lưu trữ dữ liệu của form
    const [name, setName] = useState('');
    const [price, setPrice] = useState(0);
    const [image, setImage] = useState('');
    const [category, setCategory] = useState('');
    const [countInStock, setCountInStock] = useState(0);
    const [description, setDescription] = useState('');
    const [loading, setLoading] = useState(true);

    // 1. Bảo vệ trang & Tải dữ liệu cũ của sản phẩm
    useEffect(() => {
        if (!userInfo || !userInfo.isAdmin) {
            navigate('/login');
            return;
        }

        const fetchProduct = async () => {
            try {
                const response = await fetch(`http://localhost:5000/api/products/${productId}`);
                const data = await response.json();

                if (response.ok) {
                    // Đổ dữ liệu cũ vào các ô input
                    setName(data.name);
                    setPrice(data.price);
                    setImage(data.image);
                    setCategory(data.category);
                    setCountInStock(data.countInStock);
                    setDescription(data.description);
                } else {
                    alert('Không tìm thấy sản phẩm!');
                }
                setLoading(false);
            } catch (error) {
                console.error('Lỗi khi lấy thông tin sản phẩm', error);
                setLoading(false);
            }
        };

        fetchProduct();
    }, [productId, userInfo, navigate]);

    // 2. Hàm xử lý khi bấm nút "Lưu thay đổi"
    const submitHandler = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch(`http://localhost:5000/api/products/${productId}`, {
                method: 'PUT', // Dùng phương thức PUT để cập nhật
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${userInfo.token}`, // Kẹp thẻ Admin vào
                },
                body: JSON.stringify({
                    name, price, image, category, countInStock, description
                }),
            });

            if (response.ok) {
                alert('Cập nhật sản phẩm thành công! 🎉');
                navigate('/admin/productlist'); // Sửa xong thì quay về danh sách
            } else {
                const data = await response.json();
                alert(data.message || 'Cập nhật thất bại');
            }
        } catch (error) {
            alert('Lỗi kết nối đến máy chủ');
        }
    };

    if (loading) return <div className="text-center py-20 font-medium">Đang tải thông tin sản phẩm...</div>;

    return (
        <div className="min-h-screen bg-nx-bg py-10 px-4">
            <div className="max-w-2xl mx-auto bg-nx-surface p-8 rounded-2xl shadow-sm border border-gray-100">

                <div className="mb-6 flex items-center justify-between">
                    <h1 className="text-2xl font-bold text-nx-text">Chỉnh sửa Sản phẩm</h1>
                    <Link to="/admin/productlist" className="text-nx-primary hover:underline font-medium">&larr; Quay lại</Link>
                </div>

                <form onSubmit={submitHandler} className="flex flex-col gap-5">
                    <div>
                        <label className="block text-sm font-medium text-nx-text mb-2">Tên sản phẩm</label>
                        <input
                            type="text" required value={name} onChange={(e) => setName(e.target.value)}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-nx-primary"
                        />
                    </div>

                    <div className="flex gap-4">
                        <div className="w-1/2">
                            <label className="block text-sm font-medium text-nx-text mb-2">Giá bán (VNĐ)</label>
                            <input
                                type="number" required value={price} onChange={(e) => setPrice(Number(e.target.value))}
                                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-nx-primary"
                            />
                        </div>
                        <div className="w-1/2">
                            <label className="block text-sm font-medium text-nx-text mb-2">Tồn kho (Số lượng)</label>
                            <input
                                type="number" required value={countInStock} onChange={(e) => setCountInStock(Number(e.target.value))}
                                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-nx-primary"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-nx-text mb-2">Link Ảnh minh họa (URL)</label>
                        <input
                            type="text" required value={image} onChange={(e) => setImage(e.target.value)}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-nx-primary"
                        />
                        {image && <img src={image} alt="Preview" className="mt-3 w-32 h-32 object-cover rounded-lg border" />}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-nx-text mb-2">Danh mục</label>
                        <input
                            type="text" required value={category} onChange={(e) => setCategory(e.target.value)}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-nx-primary"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-nx-text mb-2">Mô tả chi tiết</label>
                        <textarea
                            rows="4" required value={description} onChange={(e) => setDescription(e.target.value)}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-nx-primary"
                        ></textarea>
                    </div>

                    <button type="submit" className="w-full bg-nx-primary text-white py-4 rounded-xl font-bold text-lg hover:bg-nx-primary-hover transition mt-2">
                        LƯU THAY ĐỔI
                    </button>
                </form>
            </div>
        </div>
    );
}

export default AdminProductEditPage;