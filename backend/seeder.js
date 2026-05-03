import dotenv from 'dotenv';
import connectDB from './config/db.js';
import Product from './models/productModel.js';
import { products } from './data.js';

dotenv.config();
connectDB();

const importData = async () => {
    try {
        // 1. Xóa sạch dữ liệu cũ
        await Product.deleteMany();

        // 2. TẠO MÀNG LỌC: Bỏ cái _id giả đi, chỉ lấy các thông tin còn lại
        const sampleProducts = products.map((product) => {
            const { _id, ...rest } = product; // Tách _id ra, giữ lại phần "rest" (phần còn lại)
            return rest;
        });

        // 3. Chèn dữ liệu đã lọc vào Database để MongoDB tự tạo _id mới
        await Product.insertMany(sampleProducts);

        console.log('✅ Đã bơm dữ liệu Sản phẩm lên MongoDB thành công!');
        process.exit();
    } catch (error) {
        console.error(`❌ Lỗi khi bơm dữ liệu: ${error}`);
        process.exit(1);
    }
};

importData();