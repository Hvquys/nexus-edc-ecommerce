import jwt from 'jsonwebtoken';
import User from '../models/userModel.js';

// Bảo vệ Route, chặn người lạ
export const protect = async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);

            req.user = await User.findById(decoded.id).select('-password');
            if (!req.user) {
                res.status(401);
                throw new Error('Người dùng không tồn tại');
            }
            next();
        } catch (error) {
            res.status(401);
            throw new Error('Không có quyền truy cập, token hết hạn hoặc không hợp lệ');
        }
    }

    if (!token) {
        res.status(401);
        throw new Error('Không có quyền truy cập, không tìm thấy token');
    }
};

// Middleware kiểm tra quyền Admin
export const admin = (req, res, next) => {
    if (req.user && ['ADMIN', 'SUPER_ADMIN'].includes(req.user.role)) {
        next();
    } else {
        res.status(403); // 403 Forbidden
        throw new Error('Không có quyền truy cập. Yêu cầu quyền Quản trị viên!');
    }
};