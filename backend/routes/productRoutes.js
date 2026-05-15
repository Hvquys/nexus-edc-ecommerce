import express from 'express';
import {
    createProduct,
    updateProduct,
    getProducts,
    getProductBySlug,
    getProductById,
    deleteProduct
} from '../controllers/productController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// -----------------------------------------------------------------
// PUBLIC ROUTES (Dành cho Storefront & Khách hàng)
// -----------------------------------------------------------------
// GET /api/products (Lấy danh sách, hỗ trợ lọc, phân trang)
router.get('/', getProducts);

// GET /api/products/slug/:slug (Xem chi tiết 1 sản phẩm trên web)
router.get('/slug/:slug', getProductBySlug);


// -----------------------------------------------------------------
// PRIVATE / ADMIN ROUTES (Dành cho Quản trị viên)
// -----------------------------------------------------------------
// POST /api/products (Tạo sản phẩm mới / Bản nháp)
router.post('/', protect, admin, createProduct);

// GET /api/products/:id (Admin lấy chi tiết để đổ vào Form Edit)
router.get('/:id', protect, admin, getProductById);

// PUT /api/products/:id (Admin cập nhật sản phẩm)
router.put('/:id', protect, admin, updateProduct);

// DELETE /api/products/:id (Admin xóa sản phẩm)
router.delete('/:id', protect, admin, deleteProduct);

export default router;