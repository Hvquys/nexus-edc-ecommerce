import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useUserStore } from '../store/userStore';

function RegisterPage() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');

    const login = useUserStore((state) => state.login); // Vẫn dùng hàm login để lưu state sau khi đăng ký xong
    const navigate = useNavigate();

    const submitHandler = async (e) => {
        e.preventDefault();
        setError('');

        // 1. Kiểm tra hai mật khẩu có khớp nhau không
        if (password !== confirmPassword) {
            setError('Mật khẩu xác nhận không khớp!');
            return;
        }

        try {
            // 2. Gọi API Đăng ký sang Backend
            const response = await fetch('http://localhost:5000/api/users', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ name, email, password }),
            });

            const data = await response.json();

            if (response.ok) {
                // Đăng ký thành công -> Server trả về thông tin user (kèm token) -> Lưu vào Zustand và về Trang chủ
                login(data);
                navigate('/');
            } else {
                // Báo lỗi (vd: Email đã tồn tại)
                setError(data.message);
            }
        } catch (err) {
            setError('Lỗi máy chủ, không thể kết nối!');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-nx-bg px-4 py-10">
            <div className="bg-nx-surface p-8 rounded-2xl shadow-sm border border-gray-100 w-full max-w-md">

                <div className="text-center mb-8">
                    <Link to="/" className="text-3xl font-bold text-nx-primary tracking-wider">NEXUS EDC</Link>
                    <h2 className="text-xl font-semibold text-nx-text mt-4">Tạo tài khoản mới</h2>
                </div>

                {error && <div className="bg-red-50 text-red-500 p-3 rounded-lg mb-6 text-sm font-medium border border-red-100">{error}</div>}

                <form onSubmit={submitHandler} className="flex flex-col gap-4">
                    <div>
                        <label className="block text-sm font-medium text-nx-text mb-1">Họ và Tên</label>
                        <input
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-nx-primary bg-nx-bg"
                            placeholder="VD: Nguyen Van A"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-nx-text mb-1">Địa chỉ Email</label>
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
                        <label className="block text-sm font-medium text-nx-text mb-1">Mật khẩu</label>
                        <input
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-nx-primary bg-nx-bg"
                            placeholder="••••••••"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-nx-text mb-1">Xác nhận Mật khẩu</label>
                        <input
                            type="password"
                            required
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-nx-primary bg-nx-bg"
                            placeholder="••••••••"
                        />
                    </div>

                    <button type="submit" className="w-full bg-nx-primary text-white py-4 rounded-xl font-bold text-lg hover:bg-nx-primary-hover transition mt-4">
                        ĐĂNG KÝ
                    </button>
                </form>

                <p className="text-center text-nx-gray mt-6">
                    Đã có tài khoản? <Link to="/login" className="text-nx-primary hover:underline">Đăng nhập</Link>
                </p>
            </div>
        </div>
    );
}

export default RegisterPage;