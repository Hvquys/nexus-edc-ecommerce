import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import morgan from 'morgan';
import chalk from 'chalk';
import cookieParser from 'cookie-parser';

// Nạp các biến môi trường
dotenv.config();

import connectDB from './config/db.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import productRoutes from './routes/productRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import cartRoutes from './routes/cartRoutes.js';
import orderRoutes from './routes/orderRoutes.js';

// Kích hoạt kết nối Database
connectDB();

// Khởi tạo ứng dụng Express
const app = express();

// Đăng ký các Middleware cơ bản
// Cấu hình CORS để cho phép Frontend (cổng 5173) giao tiếp và nhận Cookie
const corsOptions = {
    origin: 'http://localhost:5173', // Trỏ đúng vào địa chỉ Frontend của bạn
    credentials: true,               // BẮT BUỘC: Cho phép đính kèm Cookie
};
app.use(cors(corsOptions));
app.use(express.json()); // Phân tích dữ liệu JSON
// Phân tích dữ liệu từ Form (URL-encoded)
app.use(express.urlencoded({ extended: true }));
// Phân tích dữ liệu từ Cookie
app.use(cookieParser());


// Morgan in log ra terminal (Giúp debug API dễ dàng hơn)
if (process.env.NODE_ENV !== 'production') {
    app.use(morgan('dev'));
}

// Tuyến Route mặc định để kiểm tra hoạt động của Server
app.get('/', (req, res) => {
    res.send('API của NEXUS EDC đang hoạt động!');
});
// --- KHU VỰC ĐĂNG KÝ CÁC ROUTES CHÍNH
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);

// Đăng ký Middleware xử lý lỗi
// BẮT BUỘC phải để ở cuối cùng, sau tất cả các routes
app.use(notFound);
app.use(errorHandler);

// Định nghĩa cổng và khởi động Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(chalk.yellow.bold(`\nServer đang chạy ở chế độ ${process.env.NODE_ENV || 'development'} trên cổng ${PORT}`));
});