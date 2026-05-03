import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCartStore } from '../store/cartStore';

function ShippingPage() {
    // Lấy hàm lưu địa chỉ và địa chỉ cũ (nếu có) từ Zustand
    const shippingAddress = useCartStore((state) => state.shippingAddress);
    const saveShippingAddress = useCartStore((state) => state.saveShippingAddress);
    const navigate = useNavigate();

    // Khởi tạo state bằng địa chỉ cũ (để tiện cho khách không phải nhập lại)
    const [address, setAddress] = useState(shippingAddress.address || '');
    const [city, setCity] = useState(shippingAddress.city || '');
    const [phone, setPhone] = useState(shippingAddress.phone || '');

    const submitHandler = (e) => {
        e.preventDefault();
        // Lưu vào Zustand
        saveShippingAddress({ address, city, phone });
        // Chuyển sang trang Chọn phương thức thanh toán (Ta sẽ làm ở bước sau)
        navigate('/payment');
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-nx-bg px-4 py-10">
            <div className="bg-nx-surface p-8 rounded-2xl shadow-sm border border-gray-100 w-full max-w-md">

                {/* Thanh tiến trình đơn giản */}
                <div className="flex justify-between items-center mb-8 text-sm font-medium text-nx-gray">
                    <span className="text-nx-primary">1. Địa chỉ</span>
                    <span>&rarr;</span>
                    <span>2. Thanh toán</span>
                    <span>&rarr;</span>
                    <span>3. Đặt hàng</span>
                </div>

                <h2 className="text-2xl font-bold text-nx-text mb-6">Địa chỉ giao hàng</h2>

                <form onSubmit={submitHandler} className="flex flex-col gap-5">
                    <div>
                        <label className="block text-sm font-medium text-nx-text mb-2">Số nhà, Tên đường</label>
                        <input
                            type="text"
                            required
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-nx-primary bg-nx-bg"
                            placeholder="VD: 123 Đường ABC..."
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-nx-text mb-2">Thành phố / Tỉnh</label>
                        <input
                            type="text"
                            required
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-nx-primary bg-nx-bg"
                            placeholder="VD: Hà Nội"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-nx-text mb-2">Số điện thoại liên hệ</label>
                        <input
                            type="text"
                            required
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-nx-primary bg-nx-bg"
                            placeholder="VD: 0987654321"
                        />
                    </div>

                    <button type="submit" className="w-full bg-nx-primary text-white py-4 rounded-xl font-bold text-lg hover:bg-nx-primary-hover transition mt-4">
                        TIẾP TỤC
                    </button>
                </form>
            </div>
        </div>
    );
}

export default ShippingPage;