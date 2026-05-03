import express from 'express';
import Product from '../models/productModel.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// 1. API: LẤY TẤT CẢ SẢN PHẨM (Khách hàng & Admin đều xem được)
router.get('/', async (req, res) => {
    try {
        const products = await Product.find({});
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: 'Lỗi khi lấy danh sách sản phẩm' });
    }
});

// 2. API: TẠO SẢN PHẨM MỚI (Chỉ Admin)
// Thường khi tạo mới, ta tạo một sản phẩm "nháp" rỗng, sau đó Admin sẽ vào form để sửa lại nội dung
router.post('/', protect, admin, async (req, res) => {
    try {
        const product = new Product({
            name: 'Tên sản phẩm mẫu',
            price: 0,
            user: req.user._id, // Ghi nhận Admin nào đã tạo
            image: '/images/sample.jpg',
            category: 'Danh mục mẫu',
            countInStock: 0,
            numReviews: 0,
            description: 'Mô tả chi tiết sản phẩm mẫu',
        });

        const createdProduct = await product.save();
        res.status(201).json(createdProduct);
    } catch (error) {
        res.status(500).json({ message: 'Lỗi khi tạo sản phẩm mới' });
    }
});

// 3. API: SỬA SẢN PHẨM (Chỉ Admin)
router.put('/:id', protect, admin, async (req, res) => {
    const { name, price, description, image, category, countInStock } = req.body;

    try {
        const product = await Product.findById(req.params.id);

        if (product) {
            product.name = name;
            product.price = price;
            product.description = description;
            product.image = image;
            product.category = category;
            product.countInStock = countInStock;

            const updatedProduct = await product.save();
            res.json(updatedProduct);
        } else {
            res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Lỗi khi cập nhật sản phẩm' });
    }
});

// 4. API: XÓA SẢN PHẨM (Chỉ Admin)
router.delete('/:id', protect, admin, async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (product) {
            await Product.deleteOne({ _id: product._id });
            res.json({ message: 'Đã xóa sản phẩm thành công' });
        } else {
            res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Lỗi khi xóa sản phẩm' });
    }
});

// 5. API: LẤY CHI TIẾT 1 SẢN PHẨM (Khách & Admin đều xem được)
// Lưu ý: Các route có /:id luôn phải đặt dưới cùng để tránh bị nhầm lẫn với các route khác (như /mine)
router.get('/:id', async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (product) {
            res.json(product);
        } else {
            res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
        }
    } catch (error) {
        res.status(404).json({ message: 'ID sản phẩm không hợp lệ' });
    }
});

export default router;