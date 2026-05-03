import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/userModel.js';

import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Hàm tiện ích: Tạo vé thông hành JWT sống trong 30 ngày
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_ACCESS_SECRET, { expiresIn: '30d' });
};

// 1. API ĐĂNG NHẬP (POST /api/users/login)
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email });

        // Nếu tìm thấy user VÀ mật khẩu giải mã ra khớp nhau
        if (user && (await user.matchPassword(password))) {
            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                isAdmin: user.isAdmin,
                token: generateToken(user._id), // Gửi kèm vé thông hành
            });
        } else {
            res.status(401).json({ message: 'Email hoặc mật khẩu không đúng' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Lỗi server' });
    }
});

// 2. API ĐĂNG KÝ (POST /api/users)
router.post('/', async (req, res) => {
    const { name, email, password } = req.body;

    try {
        // Kiểm tra xem email đã có ai dùng chưa
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'Email này đã được sử dụng' });
        }

        // Nếu chưa ai dùng -> Tạo user mới
        const user = await User.create({ name, email, password });

        if (user) {
            res.status(201).json({
                _id: user._id,
                name: user.name,
                email: user.email,
                isAdmin: user.isAdmin,
                token: generateToken(user._id),
            });
        } else {
            res.status(400).json({ message: 'Dữ liệu người dùng không hợp lệ' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Lỗi server' });
    }
});

// 3. API: Lấy danh sách tất cả người dùng (Chỉ Admin)
router.get('/', protect, admin, async (req, res) => {
    try {
        const users = await User.find({});
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: 'Lỗi khi lấy danh sách người dùng' });
    }
});

// 4. API: Xóa người dùng (Chỉ Admin)
router.delete('/:id', protect, admin, async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (user) {
            // Bảo vệ: Không cho phép Admin tự xóa chính mình hoặc xóa Admin khác (tránh lỡ tay)
            if (user.isAdmin) {
                res.status(400).json({ message: 'Không thể xóa tài khoản Quản trị viên!' });
                return;
            }
            await User.deleteOne({ _id: user._id });
            res.json({ message: 'Đã xóa người dùng thành công' });
        } else {
            res.status(404).json({ message: 'Không tìm thấy người dùng' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Lỗi khi xóa người dùng' });
    }
});

export default router;