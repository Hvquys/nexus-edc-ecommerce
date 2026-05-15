import Cart from '../models/cartModel.js';
import { sendSuccess } from '../utils/apiResponse.js';

// =====================================================================
// ĐỒNG BỘ GIỎ HÀNG TỪ FRONTEND LÊN DATABASE (SMART MERGE)
// Route: POST /api/cart/sync
// Access: Private
// =====================================================================
export const syncCart = async (req, res) => {
    // cartItems từ Frontend gửi lên có dạng: [{ _id: "id_san_pham", qty: 2, ... }]
    const { cartItems: frontendItems } = req.body;

    // Tìm giỏ hàng hiện tại của user trong DB
    let cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
        // QUY TẮC 2: Chưa có trong DB -> Bổ sung (Tạo mới hoàn toàn)
        const newCartItems = frontendItems.map(item => ({
            product: item._id, // Map _id của Frontend thành product reference trong DB
            qty: item.qty
        }));

        cart = await Cart.create({
            user: req.user._id,
            cartItems: newCartItems
        });
    } else {
        // Đã có trong DB -> Thực hiện logic kiểm tra và gộp (Merge)
        frontendItems.forEach(fItem => {
            // Tìm xem sản phẩm từ Frontend đã có trong DB chưa
            const dbItemIndex = cart.cartItems.findIndex(
                (dItem) => dItem.product.toString() === fItem._id
            );

            if (dbItemIndex > -1) {
                // QUY TẮC 1: Nếu đã có, kiểm tra số lượng
                const dbQty = cart.cartItems[dbItemIndex].qty;
                if (dbQty < fItem.qty) {
                    // Cập nhật số lượng trong DB bằng với số lượng trước khi đăng nhập (Frontend)
                    cart.cartItems[dbItemIndex].qty = fItem.qty;
                }
            } else {
                // QUY TẮC 2: Chưa có trong giỏ hàng DB -> Bổ sung vào
                cart.cartItems.push({
                    product: fItem._id,
                    qty: fItem.qty
                });
            }
        });

        await cart.save();
    }

    // Bước phụ: Sau khi lưu xong, Populate (lấy chi tiết sản phẩm) để trả về cho Frontend
    await cart.populate('cartItems.product');

    // Ép kiểu dữ liệu trả về cho khớp với cấu trúc State của Zustand Frontend
    const formattedCart = cart.cartItems
        .filter(item => item.product !== null) // Đề phòng sản phẩm đã bị xóa khỏi DB chính
        .map(item => ({
            ...item.product._doc,
            qty: item.qty
        }));

    return sendSuccess(res, 200, 'Đồng bộ giỏ hàng thành công', formattedCart);
};

// =====================================================================
// LẤY GIỎ HÀNG HIỆN TẠI (Dùng khi user load lại trang hoặc login thiết bị mới)
// Route: GET /api/cart
// Access: Private
// =====================================================================
export const getMyCart = async (req, res) => {
    const cart = await Cart.findOne({ user: req.user._id }).populate('cartItems.product');

    let formattedCart = [];
    if (cart) {
        formattedCart = cart.cartItems
            .filter(item => item.product !== null)
            .map(item => ({
                ...item.product._doc,
                qty: item.qty
            }));
    }

    return sendSuccess(res, 200, 'Lấy giỏ hàng thành công', formattedCart);
};