import express from 'express';
import { createBrand, getBrands, updateBrand, deleteBrand } from '../controllers/brandController.js';
import { protect, admin } from '../middleware/authMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';

const router = express.Router();

// Public: Ai cũng xem được danh sách nhãn hàng (để hiện ở trang chủ/lọc)
// Private: Chỉ Admin mới được tạo
router.route('/')
    .get(getBrands)
    .post(protect, admin, upload.single('logo'), createBrand);

router.route('/:id')
    .put(protect, admin, upload.single('logo'), updateBrand)
    .delete(protect, admin, deleteBrand);

export default router;