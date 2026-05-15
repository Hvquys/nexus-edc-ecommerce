import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const otpSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true
    },
    otp: {
        type: String,
        required: true
    },
    type: {
        type: String,
        enum: ['REGISTER', 'FORGOT_PASSWORD'],
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now,
        expires: 300 // TTL Index: Tự động xóa document này sau 300 giây (5 phút)
    }
});

// Middleware: Tự động băm (hash) OTP trước khi lưu vào Database
otpSchema.pre('save', async function () {
    if (this.isModified('otp')) {
        const salt = await bcrypt.genSalt(10);
        this.otp = await bcrypt.hash(this.otp, salt);
    }
});

export default mongoose.model('Otp', otpSchema);