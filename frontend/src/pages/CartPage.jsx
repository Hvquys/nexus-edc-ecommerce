import { Link } from 'react-router-dom';
import { useCartStore } from '../store/cartStore';
import { useNavigate } from 'react-router-dom';
import { useUserStore } from '../store/userStore';

function CartPage() {

    const userInfo = useUserStore((state) => state.userInfo);
    const navigate = useNavigate();

// Hàm xử lý khi bấm nút Thanh toán
    const checkoutHandler = () => {
        if (userInfo) {
            navigate('/shipping'); // Đã đăng nhập -> Cho vào nhập địa chỉ
        } else {
            navigate('/login'); // Chưa đăng nhập -> Đuổi ra trang Đăng nhập
        }
    };

    // Lấy dữ liệu và các hàm từ "bộ não" Zustand
    const cartItems = useCartStore((state) => state.cartItems);
    const removeFromCart = useCartStore((state) => state.removeFromCart);
    const updateQuantity = useCartStore((state) => state.updateQuantity);
    const totalItems = useCartStore((state) => state.getTotalItems());

    // Tính tổng tiền = Tổng của (Giá sản phẩm * Số lượng)
    const totalPrice = cartItems.reduce((acc, item) => acc + item.price * item.qty, 0);

    return (
        <div className="min-h-screen flex flex-col bg-nx-bg">
            {/* HEADER ĐƠN GIẢN */}
            <header className="bg-nx-surface shadow-sm py-4">
                <div className="max-w-6xl mx-auto px-4 flex justify-between items-center">
                    <Link to="/" className="text-2xl font-bold text-nx-primary tracking-wider">NEXUS EDC</Link>
                    <Link to="/cart" className="font-medium text-nx-primary">
                        Giỏ hàng ({totalItems})
                    </Link>
                </div>
            </header>

            {/* NỘI DUNG CHÍNH */}
            <main className="grow max-w-6xl mx-auto px-4 py-8 w-full">
                <h1 className="text-2xl md:text-3xl font-bold text-nx-text mb-8">Giỏ hàng của bạn</h1>

                {/* NẾU GIỎ HÀNG TRỐNG */}
                {cartItems.length === 0 ? (
                    <div className="bg-nx-surface p-10 rounded-xl text-center shadow-sm border border-gray-100">
                        <p className="text-xl text-nx-gray mb-6">Giỏ hàng đang trống 😢</p>
                        <Link to="/" className="inline-block bg-nx-primary text-white px-6 py-3 rounded-lg font-medium hover:bg-nx-primary-hover transition">
                            Tiếp tục mua sắm
                        </Link>
                    </div>
                ) : (
                    /* NẾU CÓ HÀNG: Chia 2 cột (Trái: Danh sách, Phải: Tính tiền) */
                    <div className="flex flex-col lg:flex-row gap-8">

                        {/* CỘT TRÁI: DANH SÁCH SẢN PHẨM */}
                        <div className="w-full lg:w-2/3 flex flex-col gap-4">
                            {cartItems.map((item) => (
                                <div key={item._id} className="flex flex-col sm:flex-row items-center gap-4 bg-nx-surface p-4 rounded-xl shadow-sm border border-gray-100">
                                    {/* Ảnh sản phẩm */}
                                    <img src={item.image} alt={item.name} className="w-24 h-24 object-cover rounded-lg border border-gray-100" />

                                    {/* Tên và Giá */}
                                    <div className="grow text-center sm:text-left">
                                        <Link to={`/product/${item._id}`} className="font-bold text-lg text-nx-text hover:text-nx-primary transition line-clamp-1">
                                            {item.name}
                                        </Link>
                                        <p className="text-nx-primary font-semibold mt-1">{item.price.toLocaleString('vi-VN')}đ</p>
                                    </div>

                                    {/* Chỉnh số lượng & Xóa */}
                                    <div className="flex items-center gap-4 mt-4 sm:mt-0">
                                        <select
                                            value={item.qty}
                                            onChange={(e) => updateQuantity(item._id, e.target.value)}
                                            className="border border-gray-300 rounded-lg px-3 py-2 bg-nx-bg text-nx-text focus:outline-none focus:ring-1 focus:ring-nx-primary cursor-pointer"
                                        >
                                            {/* Tạo ra 10 tùy chọn số lượng (từ 1 đến 10) */}
                                            {[...Array(10).keys()].map((x) => (
                                                <option key={x + 1} value={x + 1}>{x + 1}</option>
                                            ))}
                                        </select>

                                        <button
                                            onClick={() => removeFromCart(item._id)}
                                            className="text-red-500 hover:text-red-700 p-2 font-medium transition"
                                        >
                                            Xóa
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* CỘT PHẢI: TỔNG KẾT ĐƠN HÀNG */}
                        <div className="w-full lg:w-1/3">
                            <div className="bg-nx-surface p-6 rounded-xl shadow-sm border border-gray-100 sticky top-24">
                                <h2 className="text-xl font-bold text-nx-text mb-4 border-b border-gray-100 pb-4">Tổng kết đơn hàng</h2>

                                <div className="flex justify-between items-center mb-4 text-nx-gray">
                                    <span>Tổng số lượng:</span>
                                    <span className="font-medium text-nx-text">{totalItems} sản phẩm</span>
                                </div>

                                <div className="flex justify-between items-center mb-6 text-nx-text">
                                    <span className="font-bold text-lg">Tạm tính:</span>
                                    <span className="font-bold text-2xl text-nx-primary">{totalPrice.toLocaleString('vi-VN')}đ</span>
                                </div>

                                <button
                                    onClick={checkoutHandler}
                                    className="w-full bg-nx-text text-white py-4 rounded-xl font-bold text-lg hover:bg-black transition active:scale-95"
                                >
                                    TIẾN HÀNH THANH TOÁN
                                </button>
                            </div>
                        </div>

                    </div>
                )}
            </main>
        </div>
    );
}

export default CartPage;