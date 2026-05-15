import express from 'express';
import { uploadImages, destroyImage } from '../controllers/uploadController.js';
import { protect, admin } from '../middleware/authMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';

const router = express.Router();

// Route upload nhận tối đa 5 file
router.post('/', protect, admin, upload.array('images', 5), uploadImages);

// Route xóa ảnh
router.post('/destroy', protect, admin, destroyImage);

export default router;