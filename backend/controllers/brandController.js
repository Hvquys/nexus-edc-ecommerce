import Brand from '../models/brandModel.js';
import Product from '../models/productModel.js';
import { generateSlug } from '../utils/formatSlug.js';
import { sendSuccess } from '../utils/apiResponse.js';
import cloudinary from '../config/cloudinary.js';
import { streamUpload } from '../utils/uploadCloudinary.js';

// @desc    Tạo nhãn hàng mới (FormData)
// @route   POST /api/brands
export const createBrand = async (req, res) => {
    // Vì dùng FormData nên dữ liệu text sẽ nằm trong req.body
    const { name, description } = req.body;

    if (!name) { res.status(400); throw new Error('Tên thương hiệu là bắt buộc'); }

    const slug = generateSlug(name);
    const brandExists = await Brand.findOne({ slug });
    if (brandExists) { res.status(400); throw new Error('Thương hiệu này đã tồn tại'); }

    let logoData = { url: '', public_id: '' };

    // Nếu người dùng có chọn file ảnh, tiến hành upload
    if (req.file) {
        try {
            // Upload buffer lên thư mục riêng của brands
            const result = await streamUpload(req.file.buffer, 'nexus_brands');
            logoData = {
                url: result.secure_url,
                public_id: result.public_id
            };
        } catch (error) {
            res.status(500); throw new Error('Lỗi khi upload logo lên Cloudinary');
        }
    }

    const brand = await Brand.create({
        name, slug, description, logo: logoData
    });

    return sendSuccess(res, 201, 'Tạo thương hiệu thành công', brand);
};

// @desc    Lấy danh sách nhãn hàng
// @route   GET /api/brands
export const getBrands = async (req, res) => {
    const brands = await Brand.find().sort({ name: 1 });
    return sendSuccess(res, 200, 'Lấy danh sách thương hiệu thành công', brands);
};

// @desc    Cập nhật nhãn hàng (FormData)
// @route   PUT /api/brands/:id
export const updateBrand = async (req, res) => {
    const { name, description } = req.body;
    const brand = await Brand.findById(req.params.id);

    if (!brand) { res.status(404); throw new Error('Không tìm thấy thương hiệu'); }

    if (name) {
        brand.name = name;
        brand.slug = generateSlug(name);
    }
    if (description !== undefined) brand.description = description;

    // Nếu người dùng upload logo mới để thay thế
    if (req.file) {
        try {
            // 1. Upload ảnh mới
            const result = await streamUpload(req.file.buffer, 'nexus_brands');

            // 2. Xóa ảnh cũ trên mây (nếu có) để tránh rác
            if (brand.logo && brand.logo.public_id) {
                await cloudinary.uploader.destroy(brand.logo.public_id);
            }

            // 3. Cập nhật link mới vào DB
            brand.logo = {
                url: result.secure_url,
                public_id: result.public_id
            };
        } catch (error) {
            res.status(500); throw new Error('Lỗi khi cập nhật logo lên Cloudinary');
        }
    }

    const updatedBrand = await brand.save();
    return sendSuccess(res, 200, 'Cập nhật thương hiệu thành công', updatedBrand);
};

// @desc    Xóa nhãn hàng
// @route   DELETE /api/brands/:id
export const deleteBrand = async (req, res) => {
    const brandId = req.params.id;
    const brand = await Brand.findById(brandId);
    if (!brand) { res.status(404); throw new Error('Không tìm thấy thương hiệu'); }

    const hasProducts = await Product.exists({ brand: brandId });
    if (hasProducts) {
        res.status(400);
        throw new Error('Không thể xóa thương hiệu đang có sản phẩm.');
    }

    // Xóa logo trên Cloudinary
    if (brand.logo && brand.logo.public_id) {
        await cloudinary.uploader.destroy(brand.logo.public_id);
    }

    await Brand.findByIdAndDelete(brandId);
    return sendSuccess(res, 200, 'Xóa thương hiệu thành công');
};