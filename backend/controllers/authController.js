import User from '../models/userModel.js';
import Otp from '../models/otpModel.js';
import sendEmail from '../utils/sendEmail.js';
import bcrypt from 'bcryptjs';
import { getEmailTemplate } from '../utils/emailTemplates.js';
import { sendSuccess } from '../utils/apiResponse.js';
import chalk from "chalk";
import { generateAccessToken, generateRefreshToken } from '../utils/generateToken.js';
import jwt from 'jsonwebtoken';
import Session from '../models/sessionModel.js';

// GỬI MÀ OTP
// Route: POST /api/auth/send-otp
export const sendOtp = async (req, res) => {
    const { email, type } = req.body;

    if (!email || !type) {
        res.status(400);
        throw new Error('Vui lòng cung cấp email và loại xác thực (type)');
    }

    if (!['REGISTER', 'FORGOT_PASSWORD'].includes(type)) {
        res.status(400);
        throw new Error('Loại xác thực không hợp lệ');
    }

    // Kiểm tra Cooldown (Chỉ kiểm tra cùng loại type)
    const existingOtp = await Otp.findOne({ email, type }).sort({ createdAt: -1 });
    if (existingOtp) {
        const timeDifference = (new Date() - existingOtp.createdAt) / 1000;
        if (timeDifference < 60) {
            res.status(429);
            throw new Error(`Vui lòng đợi ${Math.ceil(60 - timeDifference)} giây trước khi yêu cầu lại.`);
        }
    }

    // Tạo mã & Lưu DB
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    await Otp.create({ email, otp: otpCode, type });

    // Lấy nội dung Email tương ứng
    const templateName = type === 'REGISTER' ? 'OTP_REGISTER' : 'OTP_FORGOT_PASSWORD';
    const emailData = getEmailTemplate(templateName, { otpCode });

    // Gửi Mail
    await sendEmail({
        email,
        subject: emailData.subject,
        html: emailData.html,
    });

    // In log otp để test nhưng mail rác trong môi trường dev
    console.log(chalk.yellow.bold(`otp đã được tạo và gửi đi thành công: ${otpCode}`))

    return sendSuccess(res, 200, 'Mã xác thực OTP đã được gửi đến email của bạn');
};

// LUỒNG 2: ĐĂNG KÝ TÀI KHOẢN
// Route: POST /api/auth/register
export const registerUser = async (req, res) => {
    const { name, email, password, otp } = req.body;

    if (!name || !email || !password || !otp) {
        res.status(400);
        throw new Error('Vui lòng điền đầy đủ thông tin');
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
        res.status(400);
        throw new Error('Email này đã được đăng ký');
    }

    // LẤY TOÀN BỘ OTP ĐANG CÒN HẠN CỦA EMAIL NÀY (Chỉ lấy loại REGISTER)
    const validOtps = await Otp.find({ email, type: 'REGISTER' });

    if (validOtps.length === 0) {
        res.status(400);
        throw new Error('Mã OTP đã hết hạn hoặc không tồn tại');
    }

    // THUẬT TOÁN ĐỐI CHIẾU MẢNG: Kiểm tra xem mã người dùng nhập có khớp với BẤT KỲ mã nào trong mảng không
    let isOtpValid = false;
    for (const otpRecord of validOtps) {
        const match = await bcrypt.compare(otp, otpRecord.otp);
        if (match) {
            isOtpValid = true;
            break; // Thoát vòng lặp ngay khi tìm thấy 1 mã đúng
        }
    }

    if (!isOtpValid) {
        res.status(400);
        throw new Error('Mã OTP không hợp lệ');
    }

    // Tạo User
    const user = await User.create({
        name,
        email,
        password,
        isEmailVerified: true
    });

    if (user) {
        // Dọn dẹp sạch sẽ OTP cũ
        await Otp.deleteMany({ email });

        // (Tuỳ chọn) Gửi email chào mừng ngay khi đăng ký thành công
        const welcomeData = getEmailTemplate('WELCOME_USER', { name: user.name });
        await sendEmail({ email: user.email, subject: welcomeData.subject, html: welcomeData.html });

        return sendSuccess(res, 201, 'Đăng ký tài khoản thành công', {
            _id: user._id,
            name: user.name,
            email: user.email,
        });
    } else {
        res.status(400);
        throw new Error('Không thể tạo tài khoản lúc này');
    }
};

// LUỒNG 3: ĐĂNG NHẬP (LOGIN)
// Route: POST /api/auth/login
export const loginUser = async (req, res) => {
    const { email, password } = req.body;

    // Kiểm tra đầu vào
    if (!email || !password) {
        res.status(400);
        throw new Error('Vui lòng nhập email và mật khẩu');
    }

    // Tìm user trong DB
    const user = await User.findOne({ email });

    if (!user) {
        res.status(401);
        throw new Error('Email không tồn tại');
    }

    // SỬ DỤNG HÀM MATCH PASSWORD BẠN VỪA VIẾT TRONG MODEL
    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
        res.status(401);
        throw new Error('Mật khẩu không chính xác');
    }
    // Sinh cặp bài trùng Token
    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    // Lưu Session vào Database (Phục vụ việc quản lý thiết bị & đăng xuất)
    await Session.create({
        user: user._id,
        refreshToken: refreshToken,
        userAgent: req.headers['user-agent'], // Lưu thông tin thiết bị
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 ngày
    });

    // Gắn Refresh Token vào Http-Only Cookie
    res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV !== 'development', // Chỉ dùng HTTPS khi chạy production
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000 // Khớp với 7 ngày của token
    });

    // Trả về Access Token và thông tin User
    return sendSuccess(res, 200, 'Đăng nhập thành công', {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        accessToken
    });
};

// LUỒNG 6: LÀM MỚI ACCESS TOKEN
// Route: POST /api/auth/refresh
export const refreshToken = async (req, res) => {
    const currentRefreshToken = req.cookies.refreshToken;

    if (!currentRefreshToken) {
        res.status(401);
        throw new Error('Không tìm thấy phiên đăng nhập, vui lòng đăng nhập lại');
    }

    try {
        const decoded = jwt.verify(currentRefreshToken, process.env.JWT_REFRESH_SECRET);

        // 1. Tìm phiên đăng nhập cũ
        const existingSession = await Session.findOne({ refreshToken: currentRefreshToken });

        if (!existingSession) {
            // Nếu token hợp lệ nhưng không có trong DB -> Có thể token cũ đã bị sử dụng hoặc bị thu hồi
            // Báo động đỏ: Yêu cầu đăng nhập lại ngay lập tức
            res.clearCookie('refreshToken');
            res.status(401);
            throw new Error('Phiên đăng nhập bất thường hoặc đã bị vô hiệu hóa');
        }

        // 2. XOAY VÒNG: Xóa phiên cũ đi
        await Session.findByIdAndDelete(existingSession._id);

        // 3. Sinh cặp Token HOÀN TOÀN MỚI
        const newAccessToken = generateAccessToken(decoded.id);
        const newRefreshToken = generateRefreshToken(decoded.id);

        // 4. Tạo phiên đăng nhập mới tinh trong Database
        await Session.create({
            user: decoded.id,
            refreshToken: newRefreshToken,
            userAgent: req.headers['user-agent'],
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
        });

        // 5. Gắn Refresh Token mới đè lên Cookie cũ
        res.cookie('refreshToken', newRefreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV !== 'development',
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        // 6. Trả Access Token mới về
        return sendSuccess(res, 200, 'Làm mới token thành công', {
            accessToken: newAccessToken
        });

    } catch (error) {
        res.status(401);
        throw new Error('Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại');
    }
};

// LUỒNG 7: ĐĂNG XUẤT
// Route: POST /api/auth/logout
export const logoutUser = async (req, res) => {
    const currentRefreshToken = req.cookies.refreshToken;

    if (currentRefreshToken) {
        // Session ra khỏi Database
        await Session.findOneAndDelete({ refreshToken: currentRefreshToken });
    }

    // Xóa Cookie ở trình duyệt bằng cách gán giá trị rỗng và set ngày hết hạn về quá khứ
    res.cookie('refreshToken', '', {
        httpOnly: true,
        expires: new Date(0)
    });

    return sendSuccess(res, 200, 'Đăng xuất thành công');
};