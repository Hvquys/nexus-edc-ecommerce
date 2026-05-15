import Order from '../models/orderModel.js';
import Product from '../models/productModel.js';
import { sendSuccess } from '../utils/apiResponse.js';

// @desc    Tạo đơn hàng mới
// @route   POST /api/orders
// @access  Private
export const addOrderItems = async (req, res) => {
    const {
        orderItems,
        shippingAddress,
        paymentMethod,
    } = req.body;

    if (orderItems && orderItems.length === 0) {
        res.status(400);
        throw new Error('Không có sản phẩm trong đơn hàng');
    }

    // 1. TÍNH TOÁN LẠI GIÁ TRỊ ĐƠN HÀNG TRÊN SERVER (Đảm bảo an toàn)
    let itemsPrice = 0;

    // Duyệt qua từng item để lấy giá mới nhất từ DB
    for (const item of orderItems) {
        const productInDb = await Product.findById(item.product);
        if (!productInDb) {
            res.status(404);
            throw new Error(`Sản phẩm ${item.name} không tồn tại`);
        }

        // Kiểm tra tồn kho trước khi đặt
        if (productInDb.countInStock < item.qty) {
            res.status(400);
            throw new Error(`Sản phẩm ${item.name} đã hết hàng hoặc không đủ số lượng`);
        }

        const price = productInDb.discountPrice > 0 ? productInDb.discountPrice : productInDb.price;
        itemsPrice += price * item.qty;
    }

    // 2. LOGIC PHÍ VẬN CHUYỂN
    const shippingPrice = itemsPrice >= 1500000 ? 0 : 30000;
    const totalPrice = itemsPrice + shippingPrice;

    // 3. TẠO ĐƠN HÀNG
    const order = new Order({
        orderItems,
        user: req.user._id,
        shippingAddress,
        paymentMethod,
        itemsPrice,
        shippingPrice,
        totalPrice,
    });

    const createdOrder = await order.save();

    // 4. TRỪ TỒN KHO (Số lượng sản phẩm giảm đi sau khi đặt thành công)
    for (const item of orderItems) {
        await Product.findByIdAndUpdate(item.product, {
            $inc: { countInStock: -item.qty }
        });
    }

    return sendSuccess(res, 201, 'Đặt hàng thành công', createdOrder);
};

// @desc    Lấy chi tiết đơn hàng theo ID
// @route   GET /api/orders/:id
// @access  Private
export const getOrderById = async (req, res) => {
    const order = await Order.findById(req.params.id).populate('user', 'name email');

    if (order) {
        // Chỉ cho phép chính chủ hoặc Admin xem đơn hàng
        if (order.user._id.toString() !== req.user._id.toString() && !req.user.isAdmin) {
            res.status(403);
            throw new Error('Bạn không có quyền xem đơn hàng này');
        }
        return sendSuccess(res, 200, 'Lấy chi tiết đơn hàng thành công', order);
    } else {
        res.status(404);
        throw new Error('Không tìm thấy đơn hàng');
    }
};

// @desc    Lấy lịch sử đơn hàng của người dùng đang đăng nhập
// @route   GET /api/orders/myorders
// @access  Private
export const getMyOrders = async (req, res) => {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    return sendSuccess(res, 200, 'Lấy lịch sử đơn hàng thành công', orders);
};

// @desc    Lấy tất cả đơn hàng (Chỉ dành cho Admin)
// @route   GET /api/orders
// @access  Private/Admin
export const getOrders = async (req, res) => {
    // Lấy tất cả đơn hàng, kèm thông tin tên và id của người đặt
    const orders = await Order.find({}).populate('user', 'id name').sort({ createdAt: -1 });
    return sendSuccess(res, 200, 'Lấy danh sách đơn hàng thành công', orders);
};

// @desc    Cập nhật trạng thái đơn hàng & Trạng thái thanh toán
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
export const updateOrderStatus = async (req, res) => {
    const order = await Order.findById(req.params.id);

    if (order) {
        order.status = req.body.status || order.status;

        // Logic thông minh: Nếu chuyển sang "Delivered" (Đã giao)
        if (req.body.status === 'Delivered') {
            order.deliveredAt = Date.now();
            // Nếu là COD thì khi giao xong mặc định là đã thu tiền
            if (order.paymentMethod === 'COD') {
                order.isPaid = true;
                order.paidAt = Date.now();
            }
        }

        // Cho phép Admin cập nhật thủ công trạng thái thanh toán (Dành cho VietQR)
        if (req.body.isPaid !== undefined) {
            order.isPaid = req.body.isPaid;
            if (req.body.isPaid) order.paidAt = Date.now();
        }

        const updatedOrder = await order.save();
        return sendSuccess(res, 200, 'Cập nhật trạng thái thành công', updatedOrder);
    } else {
        res.status(404);
        throw new Error('Không tìm thấy đơn hàng');
    }
};