import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

// Khai báo Schema phụ cho địa chỉ (không cần _id riêng)
const shippingAddressSchema = new mongoose.Schema({
    receiverName: { type: String }, // Tên người nhận
    phone: { type: String },        // Số điện thoại nhận hàng
    province: { type: String },     // Tỉnh/Thành phố
    district: { type: String },     // Quận/Huyện
    ward: { type: String },         // Phường/Xã
    detail: { type: String }        // Số nhà, tên đường, ngõ...
}, { _id: false });

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: {
        type: String,
        enum: ['USER', 'ADMIN', 'SUPER_ADMIN'],
        default: 'USER'
    },
    isEmailVerified: { type: Boolean, default: false },
    // Nhúng địa chỉ giao hàng vào User
    shippingAddress: shippingAddressSchema
}, { timestamps: true });

// Middleware băm mật khẩu
userSchema.pre('save', async function () {
    if (!this.isModified('password')) return;
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Hàm so sánh mật khẩu
userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.model('User', userSchema);