import User from '../models/userModel.js';
import { sendSuccess } from '../utils/apiResponse.js';

// @desc    Lấy thông tin hồ sơ cá nhân
// @route   GET /api/users/profile
export const getUserProfile = async (req, res) => {
    const user = await User.findById(req.user._id).select('-password');
    if (user) {
        return sendSuccess(res, 200, 'Lấy thông tin hồ sơ thành công', user);
    } else {
        res.status(404);
        throw new Error('Không tìm thấy người dùng');
    }
}

// @desc    Cập nhật tên người dùng
// @route   PUT /api/users/profile/name
export const updateName = async (req, res) => {
    const user = await User.findById(req.user._id);
    if (user) {
        user.name = req.body.name || user.name;
        const updatedUser = await user.save();
        return sendSuccess(res, 200, 'Cập nhật tên thành công', { name: updatedUser.name });
    } else {
        res.status(404);
        throw new Error('Không tìm thấy người dùng');
    }
};

// @desc    Đổi mật khẩu
// @route   PUT /api/users/profile/password
export const updatePassword = async (req, res) => {
    const { oldPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id);

    if (user) {
        const isMatch = await user.matchPassword(oldPassword);
        if (!isMatch) {
            res.status(400);
            throw new Error('Mật khẩu cũ không chính xác');
        }
        user.password = newPassword;
        await user.save();
        return sendSuccess(res, 200, 'Đổi mật khẩu thành công');
    } else {
        res.status(404);
        throw new Error('Không tìm thấy người dùng');
    }
};

// @desc    Cập nhật địa chỉ giao hàng
// @route   PUT /api/users/profile/address
export const updateAddress = async (req, res) => {
    const user = await User.findById(req.user._id);
    if (user) {
        user.shippingAddress = {
            receiverName: req.body.receiverName || user.shippingAddress?.receiverName || '',
            phone: req.body.phone || user.shippingAddress?.phone || '',
            province: req.body.province || user.shippingAddress?.province || '',
            district: req.body.district || user.shippingAddress?.district || '',
            ward: req.body.ward || user.shippingAddress?.ward || '',
            detail: req.body.detail || user.shippingAddress?.detail || '',
        };
        const updatedUser = await user.save();
        return sendSuccess(res, 200, 'Cập nhật địa chỉ thành công', updatedUser.shippingAddress);
    } else {
        res.status(404);
        throw new Error('Không tìm thấy người dùng');
    }
};

// @desc    Admin lấy tất cả người dùng
export const getUsers = async (req, res) => {
    const users = await User.find({}).select('-password');
    return sendSuccess(res, 200, 'Lấy danh sách người dùng thành công', users);
};

// @desc    Admin xóa người dùng
export const deleteUser = async (req, res) => {
    const user = await User.findById(req.params.id);
    if (user) {
        // 1. Chống tự sát
        if (user._id.toString() === req.user._id.toString()) {
            res.status(400); throw new Error('Không thể tự xóa chính mình');
        }

        // 2. Phân cấp quyền: ADMIN thường không thể xóa ADMIN khác hoặc SUPER_ADMIN
        if (req.user.role === 'ADMIN' && ['ADMIN', 'SUPER_ADMIN'].includes(user.role)) {
            res.status(403);
            throw new Error('Bạn không có quyền xóa Quản trị viên khác. Yêu cầu cấp Super Admin.');
        }

        await User.deleteOne({ _id: user._id });
        return sendSuccess(res, 200, 'Xóa người dùng thành công');
    } else {
        res.status(404); throw new Error('Không tìm thấy người dùng');
    }
};

// @desc    Admin cập nhật quyền
export const updateUserByAdmin = async (req, res) => {
    const user = await User.findById(req.params.id);
    if (user) {
        // 1. Không cho tự đổi quyền mình
        if (user._id.toString() === req.user._id.toString()) {
            res.status(400); throw new Error('Bạn không thể tự thay đổi quyền của chính mình');
        }

        // 2. ADMIN thường không được phép phong tước/giáng chức ADMIN khác hoặc SUPER_ADMIN
        if (req.user.role === 'ADMIN' && ['ADMIN', 'SUPER_ADMIN'].includes(user.role)) {
            res.status(403);
            throw new Error('Bạn không có quyền can thiệp vào tài khoản cấp cao hơn.');
        }

        // 3. Không cho phép ai (kể cả Super Admin) gán quyền tào lao ngoài 3 role đã quy định
        const newRole = req.body.role;
        if (newRole && !['USER', 'ADMIN', 'SUPER_ADMIN'].includes(newRole)) {
            res.status(400); throw new Error('Quyền không hợp lệ');
        }

        user.role = newRole || user.role;
        const updatedUser = await user.save();

        return sendSuccess(res, 200, 'Cập nhật quyền người dùng thành công', {
            _id: updatedUser._id,
            role: updatedUser.role, // Trả về role thay vì isAdmin
        });
    } else {
        res.status(404); throw new Error('Không tìm thấy người dùng');
    }
};