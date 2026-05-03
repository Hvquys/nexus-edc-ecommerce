import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useUserStore } from '../store/userStore';

function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    // Lấy hàm login từ Zustand và hàm chuyển trang từ React Router
    const login = useUserStore((state) => state.login);
    const navigate = useNavigate();

    const submitHandler = async (e) => {
        e.preventDefault(); // Ngăn trình duyệt tải lại trang khi bấm submit
        setError(''); // Xóa lỗi cũ (nếu có)

        try {
            // Gọi API sang Backend
            const response = await fetch('http://localhost:5000/api/users/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                // Đóng gói email và password gửi đi
                body: JSON.stringify({ email, password }),
            });

            const data = await response.json();

            if (response.ok) {
                // Đăng nhập thành công -> Lưu vào Zustand và đá về Trang chủ
                login(data);
                navigate('/');
            } else {
                // Đăng nhập thất bại (sai pass/email) -> Hiện lỗi từ backend
                setError(data.message);
            }
        } catch (err) {
            setError('Lỗi máy chủ, không thể kết nối!');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-nx-bg px-4">
            <div className="bg-nx-surface p-8 rounded-2xl shadow-sm border border-gray-100 w-full max-w-md">

                <div className="text-center mb-8">
                    <Link to="/" className="text-3xl font-bold text-nx-primary tracking-wider">NEXUS EDC</Link>
                    <h2 className="text-xl font-semibold text-nx-text mt-4">Đăng nhập tài khoản</h2>
                </div>

                {/* Hiện khung báo lỗi nếu có */}
                {error && <div className="bg-red-50 text-red-500 p-3 rounded-lg mb-6 text-sm font-medium border border-red-100">{error}</div>}

                <form onSubmit={submitHandler} className="flex flex-col gap-5">
                    <div>
                        <label className="block text-sm font-medium text-nx-text mb-2">Địa chỉ Email</label>
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-nx-primary bg-nx-bg"
                            placeholder="nhap@email.com"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-nx-text mb-2">Mật khẩu</label>
                        <input
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-nx-primary bg-nx-bg"
                            placeholder="••••••••"
                        />
                    </div>

                    <button type="submit" className="w-full bg-nx-text text-white py-4 rounded-xl font-bold text-lg hover:bg-black transition mt-2">
                        ĐĂNG NHẬP
                    </button>
                </form>

                <p className="text-center text-nx-gray mt-6">
                    Chưa có tài khoản? <Link to="/register" className="text-nx-primary hover:underline">Đăng ký ngay</Link>
                </p>
            </div>
        </div>
    );
}

export default LoginPage;