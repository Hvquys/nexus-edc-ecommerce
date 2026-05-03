import mongoose from 'mongoose';

const connectDB = async () => {
    try {
        // Kết nối đến MongoDB bằng chuỗi URI trong file .env
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log(`✅ Đã kết nối MongoDB thành công: ${conn.connection.host}`);
    } catch (error) {
        console.error(`❌ Lỗi kết nối MongoDB: ${error.message}`);
        process.exit(1); // Dừng server nếu kết nối thất bại
    }
};

export default connectDB;