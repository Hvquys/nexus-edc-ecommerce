import { streamUpload } from '../utils/uploadCloudinary.js';
import cloudinary from '../config/cloudinary.js';
import { sendSuccess } from '../utils/apiResponse.js';

// @desc    Upload mảng ảnh lên Cloudinary
// @route   POST /api/upload
// @access  Private/Admin
export const uploadImages = async (req, res) => {
    if (!req.files || req.files.length === 0) {
        res.status(400); throw new Error('Không có file nào được tải lên');
    }

    // Upload tất cả ảnh lên mây
    const uploadPromises = req.files.map(file => streamUpload(file.buffer, 'nexus_products'));
    const uploadResults = await Promise.all(uploadPromises);

    // Trả về mảng chuẩn cấu trúc
    const images = uploadResults.map(result => ({
        url: result.secure_url,
        public_id: result.public_id
    }));

    return sendSuccess(res, 200, 'Upload ảnh thành công', images);
};

// @desc    Xóa 1 ảnh khỏi Cloudinary (Dùng khi user bấm X trên giao diện)
// @route   POST /api/upload/destroy
// @access  Private/Admin
export const destroyImage = async (req, res) => {
    const { public_id } = req.body;

    if (!public_id) {
        res.status(400); throw new Error('Thiếu public_id của ảnh');
    }

    await cloudinary.uploader.destroy(public_id);
    return sendSuccess(res, 200, 'Xóa ảnh thành công');
};