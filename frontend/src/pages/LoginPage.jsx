import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

const LoginPage = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const { login, isLoading } = useAuthStore();
    const navigate = useNavigate();
    const location = useLocation();

    const redirectParam = new URLSearchParams(location.search).get('redirect');

    const handleSubmit = async (e) => {
        e.preventDefault();

        const success = await login(email, password);

        if (success) {
            // Lấy userInfo mới nhất từ store ngay sau khi login thành công
            const user = useAuthStore.getState().userInfo;

            // --- ĐIỀU HƯỚNG RBAC TỐI ƯU ---
            if (redirectParam) {
                navigate(redirectParam);
            } else if (user && ['ADMIN', 'SUPER_ADMIN'].includes(user.role)) {
                // Nếu role nằm trong mảng này -> Cho vào trang Quản trị
                navigate('/admin');
            } else {
                // Khách hàng -> Về trang chủ
                navigate('/');
            }
        }
    };

    return (
        <div className="flex justify-center items-center min-h-[70vh] bg-gray-50">
            <div className="w-full max-w-md p-8 bg-white rounded-xl shadow-sm border border-gray-100">
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold text-gray-800">Đăng Nhập</h2>
                    <p className="text-gray-500 mt-2 text-sm">Chào mừng trở lại với NEXUS EDC</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
                            placeholder="Nhập email của bạn"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Mật khẩu</label>
                        <input
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
                            placeholder="••••••••"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full py-2.5 text-white bg-primary-600 rounded-lg hover:bg-primary-700 font-semibold transition-colors disabled:opacity-60 disabled:cursor-not-allowed mt-2"
                    >
                        {isLoading ? 'Đang xác thực...' : 'Đăng Nhập'}
                    </button>
                </form>

                <p className="mt-6 text-center text-sm text-gray-600">
                    Chưa có tài khoản? <Link to="/register" className="text-primary-600 font-medium hover:underline">Đăng ký ngay</Link>
                </p>
            </div>
        </div>
    );
};

export default LoginPage;