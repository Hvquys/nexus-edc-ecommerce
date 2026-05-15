import jwt from 'jsonwebtoken';

// 1. Access Token: Ngắn hạn (15 phút), dùng để gọi API liên tục
export const generateAccessToken = (userId) => {
    return jwt.sign({ id: userId }, process.env.JWT_ACCESS_SECRET, {
        expiresIn: '15m',
    });
};

// 2. Refresh Token: Dài hạn (7 ngày), dùng để xin lại Access Token mới mà không cần đăng nhập lại
export const generateRefreshToken = (userId) => {
    return jwt.sign({ id: userId }, process.env.JWT_REFRESH_SECRET, {
        expiresIn: '7d',
    });
};