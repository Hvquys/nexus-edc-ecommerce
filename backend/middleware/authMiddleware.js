import jwt from 'jsonwebtoken';
import User from '../models/userModel.js';

// 1. KHIÊN 1: Kiểm tra xem đã đăng nhập chưa (Giống hệt hàm protect cũ)
export const protect = async (req, res, next) => {
    let token = req.headers.authorization;

    if (token && token.startsWith('Bearer ')) {
        try {
            token = token.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);

            // Tìm user trong DB (nhưng không lấy mật khẩu) và gắn vào req
            req.user = await User.findById(decoded.id).select('-password');
            next();
        } catch (error) {
            console.error("Token này bị lỗi rồi:", error.message);
            res.status(401).json({ message: 'Token không hợp lệ' });
        }
    } else {
        res.status(401).json({ message: 'Không có quyền truy cập' });
    }
};

// 2. KHIÊN 2 (MỚI): Kiểm tra xem có phải Admin không
export const admin = (req, res, next) => {
    if (req.user && req.user.isAdmin) {
        next(); // Nếu là Admin thì cho đi tiếp
    } else {
        res.status(403).json({ message: 'Từ chối truy cập! Chỉ dành cho Quản trị viên.' });
    }
};