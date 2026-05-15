import mongoose from 'mongoose';

const brandSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Tên thương hiệu là bắt buộc'],
        unique: true,
        trim: true
    },
    slug: {
        type: String,
        unique: true,
        lowercase: true
    },
    logo: {
        url: { type: String },
        public_id: { type: String }
    },
    description: { type: String }
}, { timestamps: true });

export default mongoose.model('Brand', brandSchema);