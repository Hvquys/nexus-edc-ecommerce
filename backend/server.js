import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { products } from './data.js';

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

// API kiểm tra server
app.get('/', (req, res) => {
    res.send('Máy chủ Nexus EDC đang hoạt động ổn định! 🚀');
});

// 1. API lấy TẤT CẢ sản phẩm
app.get('/api/products', (req, res) => {
    // Trả mảng products về dưới dạng JSON
    res.json(products);
});

// 2. API lấy CHI TIẾT 1 sản phẩm dựa vào ID
app.get('/api/products/:id', (req, res) => {
    // Lấy cái id từ trên đường dẫn URL
    const productId = req.params.id;
    // Đi tìm sản phẩm có id tương ứng
    const product = products.find((p) => p._id === productId);

    if (product) {
        res.json(product);
    } else {
        // Báo lỗi 404 (Không tìm thấy) nếu nhập sai ID
        res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server đang chạy lướt sóng tại cổng http://localhost:${PORT}`);
});