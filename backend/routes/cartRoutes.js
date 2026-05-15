import express from 'express';
import { getMyCart, syncCart } from '../controllers/cartController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Bắt buộc phải đăng nhập (protect) mới được gọi 2 API này
router.route('/')
    .get(protect, getMyCart)
    .post(protect, syncCart);

export default router;