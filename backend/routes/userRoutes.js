import express from 'express';
import { getUserProfile, updateName, updatePassword, updateAddress, getUsers, deleteUser, updateUserByAdmin } from '../controllers/userController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Routes cho Khách hàng
router.get('/profile', protect, getUserProfile);
router.put('/profile/name', protect, updateName);
router.put('/profile/password', protect, updatePassword);
router.put('/profile/address', protect, updateAddress);

// Routes cho Admin
router.route('/')
    .get(protect, admin, getUsers); // GET /api/users

router.route('/:id')
    .delete(protect, admin, deleteUser)
    .put(protect, admin, updateUserByAdmin); // DELETE /api/users/:id

export default router;