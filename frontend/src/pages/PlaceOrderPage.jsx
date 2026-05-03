import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCartStore } from '../store/cartStore';
import { useUserStore } from '../store/userStore';

function PlaceOrderPage() {
    const navigate = useNavigate();

    // Rút toàn bộ dữ liệu từ "Bộ não" Zustand ra
    const cartItems = useCartStore((state) => state.cartItems);
    const shippingAddress = useCartStore((state) => state.shippingAddress);
    const paymentMethod = useCartStore((state) => state.paymentMethod);

    // Bảo vệ luồng: Phải có địa chỉ và phương thức mới được vào đây
    useEffect(() => {
        if (!shippingAddress.address) {
            navigate('/shipping');
        } else if (!paymentMethod) {
            navigate('/payment');
        }
    }, [shippingAddress, paymentMethod, navigate]);

    // TÍNH TOÁN TIỀN BẠC
    // 1. Tiền hàng
    const itemsPrice = cartItems.reduce((acc, item) => acc + item.price * item.qty, 0);
    // 2. Phí ship (Đơn trên 1 triệu -> Freeship, ngược lại 30k)
    const shippingPrice = itemsPrice > 1000000 ? 0 : 30000;
    // 3. Tổng tiền phải trả
    const totalPrice = itemsPrice + shippingPrice;

    // Hàm xử lý khi bấm nút Đặt Hàng
    const userInfo = useUserStore((state) => state.userInfo);
    const clearCartItems = useCartStore((state) => state.clearCartItems);

    const placeOrderHandler = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/orders', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${userInfo.token}`, // Gửi kèm vé thông hành
                },
                body: JSON.stringify({
                    orderItems: cartItems.map(item => ({
                        name: item.name,
                        qty: item.qty,
                        image: item.image,
                        price: item.price,
                        product: item._id
                    })),
                    shippingAddress,
                    paymentMethod,
                    itemsPrice,
                    shippingPrice,
                    totalPrice,
                }),
            });

            const data = await response.json();

            if (response.ok) {
                clearCartItems(); // Xóa sạch giỏ hàng
                alert('Chúc mừng! Bạn đã đặt hàng thành công 🚀');
                navigate(`/order/${data._id}`);
            } else {
                alert(data.message || 'Có lỗi xảy ra khi đặt hàng');
            }
        } catch (error) {
            console.error('Lỗi:', error);
            alert('Không thể kết nối tới máy chủ');
        }
    };

    return (
        <div className="min-h-screen bg-nx-bg flex flex-col">
            {/* HEADER ĐƠN GIẢN */}
            <header className="bg-nx-surface shadow-sm py-4">
                <div className="max-w-6xl mx-auto px-4">
                    <Link to="/" className="text-2xl font-bold text-nx-primary tracking-wider">NEXUS EDC</Link>
                </div>
            </header>

            <main className="grow max-w-6xl mx-auto px-4 py-8 w-full">
                {/* Thanh tiến trình */}
                <div className="flex justify-center items-center mb-10 text-sm font-medium text-nx-gray">
                    <span className="text-nx-text">1. Địa chỉ</span>
                    <span className="mx-4">&rarr;</span>
                    <span className="text-nx-text">2. Thanh toán</span>
                    <span className="mx-4">&rarr;</span>
                    <span className="text-nx-primary font-bold">3. Chốt đơn</span>
                </div>

                <div className="flex flex-col lg:flex-row gap-8">

                    {/* CỘT TRÁI: THÔNG TIN ĐƠN HÀNG */}
                    <div className="w-full lg:w-2/3 flex flex-col gap-6">

                        {/* Box 1: Địa chỉ */}
                        <div className="bg-nx-surface p-6 rounded-xl shadow-sm border border-gray-100">
                            <h2 className="text-xl font-bold text-nx-text mb-4 pb-2 border-b">Địa chỉ giao hàng</h2>
                            <p className="text-nx-text"><span className="font-medium text-nx-gray">Địa chỉ: </span>
                                {shippingAddress.address}, {shippingAddress.city}
                            </p>
                            <p className="text-nx-text mt-2"><span className="font-medium text-nx-gray">Điện thoại: </span>
                                {shippingAddress.phone}
                            </p>
                        </div>

                        {/* Box 2: Phương thức */}
                        <div className="bg-nx-surface p-6 rounded-xl shadow-sm border border-gray-100">
                            <h2 className="text-xl font-bold text-nx-text mb-4 pb-2 border-b">Phương thức thanh toán</h2>
                            <p className="text-nx-text font-medium">{paymentMethod}</p>
                        </div>

                        {/* Box 3: Danh sách món đồ */}
                        <div className="bg-nx-surface p-6 rounded-xl shadow-sm border border-gray-100">
                            <h2 className="text-xl font-bold text-nx-text mb-4 pb-2 border-b">Sản phẩm đã chọn</h2>
                            {cartItems.length === 0 ? (
                                <p>Giỏ hàng trống</p>
                            ) : (
                                <div className="flex flex-col gap-4">
                                    {cartItems.map((item, index) => (
                                        <div key={index} className="flex items-center gap-4">
                                            <img src={item.image} alt={item.name} className="w-16 h-16 object-cover rounded-lg border" />
                                            <Link to={`/product/${item._id}`} className="grow font-medium text-nx-text hover:text-nx-primary">
                                                {item.name}
                                            </Link>
                                            <div className="font-medium text-nx-gray">
                                                {item.qty} x {item.price.toLocaleString('vi-VN')}đ = <span className="text-nx-text">{(item.qty * item.price).toLocaleString('vi-VN')}đ</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* CỘT PHẢI: BẢNG TÍNH TIỀN */}
                    <div className="w-full lg:w-1/3">
                        <div className="bg-nx-surface p-6 rounded-xl shadow-sm border border-gray-100 sticky top-8">
                            <h2 className="text-xl font-bold text-nx-text mb-6 pb-2 border-b">Tổng kết đơn hàng</h2>

                            <div className="flex justify-between items-center mb-4 text-nx-text">
                                <span className="text-nx-gray">Tạm tính:</span>
                                <span className="font-medium">{itemsPrice.toLocaleString('vi-VN')}đ</span>
                            </div>

                            <div className="flex justify-between items-center mb-4 text-nx-text">
                                <span className="text-nx-gray">Phí giao hàng:</span>
                                <span className="font-medium">{shippingPrice === 0 ? 'Miễn phí' : `${shippingPrice.toLocaleString('vi-VN')}đ`}</span>
                            </div>

                            <div className="flex justify-between items-center mb-8 text-nx-text pt-4 border-t">
                                <span className="font-bold text-lg">Tổng cộng:</span>
                                <span className="font-bold text-2xl text-nx-primary">{totalPrice.toLocaleString('vi-VN')}đ</span>
                            </div>

                            <button
                                onClick={placeOrderHandler}
                                disabled={cartItems.length === 0}
                                className="w-full bg-nx-primary text-white py-4 rounded-xl font-bold text-lg hover:bg-nx-primary-hover transition active:scale-95 disabled:bg-gray-300 disabled:cursor-not-allowed"
                            >
                                ĐẶT HÀNG NGAY
                            </button>
                        </div>
                    </div>

                </div>
            </main>
        </div>
    );
}

export default PlaceOrderPage;