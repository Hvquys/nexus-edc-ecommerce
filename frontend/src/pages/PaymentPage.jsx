import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCartStore } from '../store/cartStore';

function PaymentPage() {
    const navigate = useNavigate();

    // Lấy thông tin từ Zustand
    const shippingAddress = useCartStore((state) => state.shippingAddress);
    const paymentMethodFromStore = useCartStore((state) => state.paymentMethod);
    const savePaymentMethod = useCartStore((state) => state.savePaymentMethod);

    // State quản lý lựa chọn hiện tại
    const [paymentMethod, setPaymentMethod] = useState(paymentMethodFromStore || 'COD');

    // Bảo mật luồng: Nếu chưa nhập địa chỉ mà cố tình nhảy vào trang này thì đuổi về trang Địa chỉ
    useEffect(() => {
        if (!shippingAddress.address) {
            navigate('/shipping');
        }
    }, [shippingAddress, navigate]);

    const submitHandler = (e) => {
        e.preventDefault();
        // Lưu phương thức vào Zustand
        savePaymentMethod(paymentMethod);
        // Chuyển sang bước cuối cùng: Chốt đơn (Place Order)
        navigate('/placeorder');
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-nx-bg px-4 py-10">
            <div className="bg-nx-surface p-8 rounded-2xl shadow-sm border border-gray-100 w-full max-w-md">

                {/* Thanh tiến trình */}
                <div className="flex justify-between items-center mb-8 text-sm font-medium text-nx-gray">
                    <span className="text-nx-text">1. Địa chỉ</span>
                    <span>&rarr;</span>
                    <span className="text-nx-primary">2. Thanh toán</span>
                    <span>&rarr;</span>
                    <span>3. Đặt hàng</span>
                </div>

                <h2 className="text-2xl font-bold text-nx-text mb-6">Phương thức thanh toán</h2>

                <form onSubmit={submitHandler} className="flex flex-col gap-5">

                    {/* Lựa chọn 1: COD */}
                    <label className="flex items-center gap-3 p-4 border border-gray-200 rounded-xl cursor-pointer hover:bg-gray-50 transition">
                        <input
                            type="radio"
                            name="paymentMethod"
                            value="COD"
                            checked={paymentMethod === 'COD'}
                            onChange={(e) => setPaymentMethod(e.target.value)}
                            className="w-5 h-5 text-nx-primary focus:ring-nx-primary"
                        />
                        <span className="font-medium text-nx-text">Thanh toán khi nhận hàng (COD)</span>
                    </label>

                    {/* Lựa chọn 2: PayPal / Thẻ tín dụng */}
                    <label className="flex items-center gap-3 p-4 border border-gray-200 rounded-xl cursor-pointer hover:bg-gray-50 transition">
                        <input
                            type="radio"
                            name="paymentMethod"
                            value="PayPal"
                            checked={paymentMethod === 'PayPal'}
                            onChange={(e) => setPaymentMethod(e.target.value)}
                            className="w-5 h-5 text-nx-primary focus:ring-nx-primary"
                        />
                        <span className="font-medium text-nx-text">PayPal hoặc Thẻ Tín Dụng</span>
                    </label>

                    <button type="submit" className="w-full bg-nx-primary text-white py-4 rounded-xl font-bold text-lg hover:bg-nx-primary-hover transition mt-4">
                        TIẾP TỤC
                    </button>
                </form>
            </div>
        </div>
    );
}

export default PaymentPage;