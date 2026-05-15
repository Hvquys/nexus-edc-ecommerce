import mongoose from 'mongoose';

const sessionSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    refreshToken: {
        type: String,
        required: true
    },
    userAgent: {
        type: String // Lưu thông tin thiết bị/trình duyệt để user biết họ đang đăng nhập ở đâu
    },
    expiresAt: {
        type: Date,
        required: true // Ngày hết hạn của Refresh Token
    }
}, { timestamps: true });

export default mongoose.model('Session', sessionSchema);