import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    isAdmin: { type: Boolean, required: true, default: false }
}, { timestamps: true });

// Hàm 1: Kiểm tra mật khẩu khách nhập vào có khớp với mật khẩu đã mã hóa trong DB không
userSchema.methods.matchPassword = async function(enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

// Hàm 2: Tự động mã hóa mật khẩu TRƯỚC KHI lưu vào Database
userSchema.pre('save', async function(next) {
    // Nếu mật khẩu không bị thay đổi (vd: khi cập nhật tên/email) thì bỏ qua
    if (!this.isModified('password')) {
        next();
    }
    // Nếu là tạo mới hoặc đổi pass, tiến hành "băm" (hash) mật khẩu
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

const User = mongoose.model('User', userSchema);
export default User;