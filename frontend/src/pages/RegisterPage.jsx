import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api.js';
import toast from 'react-hot-toast';

const RegisterPage = () => {
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({ name: '', email: '', password: '', otp: '' });
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const handleSendOtp = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            await api.post('/auth/send-otp', { email: formData.email, type: 'REGISTER' });
            toast.success('Mã xác thực đã được gửi đến email!');
            setStep(2);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Có lỗi khi gửi mã OTP');
        } finally {
            setIsLoading(false);
        }
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            await api.post('/auth/register', formData);
            toast.success('Tạo tài khoản thành công! Vui lòng đăng nhập.');
            navigate('/login');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Mã OTP không chính xác');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex justify-center items-center min-h-[70vh] bg-gray-50">
            <div className="w-full max-w-md p-8 bg-white rounded-xl shadow-sm border border-gray-100">
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold text-gray-800">Đăng Ký Tài Khoản</h2>
                    <p className="text-gray-500 mt-2 text-sm">
                        {step === 1 ? 'Điền thông tin để bắt đầu' : 'Xác thực email của bạn'}
                    </p>
                </div>

                {step === 1 ? (
                    <form onSubmit={handleSendOtp} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Họ và tên</label>
                            <input type="text" required value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})}
                                   className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500" placeholder="VD: Nguyễn Văn A" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                            <input type="email" required value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})}
                                   className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500" placeholder="email@example.com" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Mật khẩu</label>
                            <input type="password" required value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})}
                                   className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500" placeholder="Tạo mật khẩu an toàn" />
                        </div>
                        <button type="submit" disabled={isLoading} className="w-full py-2.5 mt-2 text-white bg-primary-600 rounded-lg hover:bg-primary-700 font-semibold disabled:opacity-60">
                            {isLoading ? 'Đang xử lý...' : 'Tiếp Tục'}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handleRegister} className="space-y-6">
                        <div className="bg-gray-50 p-4 rounded-lg text-center border border-gray-200">
                            <p className="text-sm text-gray-600">Đang đăng ký cho email:</p>
                            <p className="font-semibold text-gray-800">{formData.email}</p>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1 text-center">Mã OTP 6 số</label>
                            <input type="text" maxLength="6" required value={formData.otp} onChange={(e) => setFormData({...formData, otp: e.target.value})}
                                   className="w-full px-4 py-3 border border-gray-300 rounded-lg text-center text-2xl tracking-[0.5em] focus:ring-2 focus:ring-primary-500 font-bold text-gray-700"
                                   placeholder="------" />
                        </div>

                        <div className="space-y-3">
                            <button type="submit" disabled={isLoading} className="w-full py-2.5 text-white bg-green-600 rounded-lg hover:bg-green-700 font-semibold disabled:opacity-60">
                                {isLoading ? 'Đang xác thực...' : 'Hoàn Tất Đăng Ký'}
                            </button>
                            <button type="button" onClick={() => setStep(1)} className="w-full py-2 text-sm text-gray-500 hover:text-gray-800 font-medium transition-colors">
                                Quay lại sửa thông tin
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
};

export default RegisterPage;