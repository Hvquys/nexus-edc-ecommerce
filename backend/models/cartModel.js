import mongoose from 'mongoose';

// Schema phụ cho từng item trong giỏ hàng (Không cần tạo _id riêng cho từng item để tránh rác DB)
const cartItemSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true
    },
    qty: {
        type: Number,
        required: true,
        min: [1, 'Số lượng tối thiểu là 1']
    }
}, { _id: false });

const cartSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true // Đảm bảo 1 user chỉ có 1 document giỏ hàng
    },
    cartItems: [cartItemSchema]
}, { timestamps: true });

export default mongoose.model('Cart', cartSchema);