import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCheckoutStore } from '../../../store/checkoutStore';
import CheckoutSteps from '../../../components/common/CheckoutSteps';
import Button from '../../../components/common/Button';
import { Wallet, Truck } from 'lucide-react';

export default function PaymentPage() {
    const navigate = useNavigate();
    const { paymentMethod, savePaymentMethod } = useCheckoutStore();
    const [method, setMethod] = useState(paymentMethod);

    const submitHandler = (e) => {
        e.preventDefault();
        savePaymentMethod(method);
        navigate('/placeorder');
    };

    return (
        <div className="bg-gray-50 min-h-screen py-10">
            <div className="max-w-2xl mx-auto px-4">
                <CheckoutSteps step1 step2 />

                <div className="bg-white p-6 md:p-10 rounded-2xl shadow-sm border border-gray-100">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Phương thức thanh toán</h2>
                    <p className="text-gray-500 mb-8 text-sm">Vui lòng chọn cách bạn muốn thanh toán đơn hàng này.</p>

                    <form onSubmit={submitHandler} className="space-y-4">
                        {/* Option 1: COD */}
                        <label className={`flex items-center gap-4 p-5 border-2 rounded-2xl cursor-pointer transition-all ${method === 'COD' ? 'border-primary-500 bg-primary-50' : 'border-gray-100 hover:border-primary-200'}`}>
                            <input type="radio" name="payment" value="COD" checked={method === 'COD'} onChange={(e) => setMethod(e.target.value)} className="hidden" />
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${method === 'COD' ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-400'}`}>
                                <Truck size={20} />
                            </div>
                            <div className="flex-1">
                                <p className="font-bold text-gray-800">Thanh toán khi nhận hàng (COD)</p>
                                <p className="text-xs text-gray-500">Bạn sẽ thanh toán tiền mặt cho shipper khi nhận được gói hàng.</p>
                            </div>
                        </label>

                        {/* Option 2: VietQR */}
                        <label className={`flex items-center gap-4 p-5 border-2 rounded-2xl cursor-pointer transition-all ${method === 'VietQR' ? 'border-primary-500 bg-primary-50' : 'border-gray-100 hover:border-primary-200'}`}>
                            <input type="radio" name="payment" value="VietQR" checked={method === 'VietQR'} onChange={(e) => setMethod(e.target.value)} className="hidden" />
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${method === 'VietQR' ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-400'}`}>
                                <Wallet size={20} />
                            </div>
                            <div className="flex-1">
                                <p className="font-bold text-gray-800">Chuyển khoản Ngân hàng (VietQR)</p>
                                <p className="text-xs text-gray-500">Quét mã QR để thanh toán nhanh chóng. Đơn hàng sẽ được xử lý ngay sau khi nhận tiền.</p>
                            </div>
                        </label>

                        <div className="pt-8 flex gap-4">
                            <Button variant="outline" type="button" onClick={() => navigate('/shipping')} className="flex-1">Quay lại</Button>
                            <Button type="submit" className="flex-2 py-4">Tiếp tục: Kiểm tra đơn hàng</Button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}