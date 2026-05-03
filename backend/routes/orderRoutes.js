import express from 'express';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import Order from '../models/orderModel.js';
import { protect, admin } from '../middleware/authMiddleware.js';

dotenv.config();

const router = express.Router();

// 1. API: Lấy TẤT CẢ đơn hàng trong hệ thống (Chỉ Admin)
router.get('/', protect, admin, async (req, res) => {
    try {
        // Dùng .populate() để moi thêm tên của người mua từ bảng User
        const orders = await Order.find({}).populate('user', 'id name');
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Lỗi khi lấy danh sách tổng đơn hàng' });
    }
});

// 2. API: Cập nhật trạng thái "Đã Giao" (Chỉ Admin)
router.put('/:id/deliver', protect, admin, async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);

        if (order) {
            order.isDelivered = true;
            order.deliveredAt = Date.now(); // Lưu lại thời gian giao cục hàng

            const updatedOrder = await order.save();
            res.json(updatedOrder);
        } else {
            res.status(404).json({ message: 'Không tìm thấy đơn hàng' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Lỗi khi cập nhật trạng thái đơn hàng' });
    }
});

// API: Tạo đơn hàng mới (POST /api/orders)
router.post('/', protect, async (req, res) => {
    const { orderItems, shippingAddress, paymentMethod, itemsPrice, shippingPrice, totalPrice } = req.body;

    if (orderItems && orderItems.length === 0) {
        res.status(400).json({ message: 'Không có sản phẩm nào trong đơn hàng' });
        return;
    }

    try {
        const order = new Order({
            user: req.userId, // Lấy từ Middleware protect
            orderItems,
            shippingAddress,
            paymentMethod,
            itemsPrice,
            shippingPrice,
            totalPrice,
        });

        const createdOrder = await order.save();
        res.status(201).json(createdOrder);
    } catch (error) {
        console.error("LỖI LƯU ĐƠN HÀNG:", error);
        res.status(500).json({ message: 'Lỗi khi tạo đơn hàng', detail: error.message });
    }
});

// API: Lấy danh sách đơn hàng của TÔI (GET /api/orders/mine)
// PHẢI ĐẶT TRƯỚC ROUTER /:id
router.get('/mine', protect, async (req, res) => {
    try {
        // Tìm tất cả đơn hàng có trường user khớp với ID của người đang đăng nhập
        const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 }); // Sắp xếp đơn mới nhất lên đầu
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Lỗi khi lấy lịch sử đơn hàng' });
    }
});

// API: Lấy chi tiết 1 đơn hàng (GET /api/orders/:id)
router.get('/:id', protect, async (req, res) => {
    try {
        // Tìm đơn hàng theo ID và "kéo" thêm thông tin tên & email của người mua từ bảng User
        const order = await Order.findById(req.params.id).populate('user', 'name email');

        if (order) {
            res.json(order);
        } else {
            res.status(404).json({ message: 'Không tìm thấy đơn hàng' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Lỗi khi lấy thông tin đơn hàng' });
    }
});

export default router;