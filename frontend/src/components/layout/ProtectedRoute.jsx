import { Navigate, useLocation, Outlet } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';

export default function ProtectedRoute({ adminOnly = false }) {
    const { userInfo } = useAuthStore();
    const location = useLocation(); // Lấy đường dẫn hiện tại mà user đang cố truy cập

    // 1. NẾU CHƯA ĐĂNG NHẬP:
    if (!userInfo) {
        // Đá về trang login và gắn thêm đuôi ?redirect=/duong-dan-dang-truy-cap
        return <Navigate to={`/login?redirect=${location.pathname}`} replace />;
    }

    // 2. NẾU YÊU CẦU QUYỀN ADMIN NHƯNG KHÔNG PHẢI ADMIN:
    if (adminOnly && !['ADMIN', 'SUPER_ADMIN'].includes(userInfo.role)) {
        return <Navigate to="/" replace />; // Đá về trang chủ
    }

    // 3. HỢP LỆ: Cho phép đi tiếp hiển thị Component con
    return <Outlet />;
}