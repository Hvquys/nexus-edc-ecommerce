import Category from '../models/categoryModel.js';
import Product from '../models/productModel.js';
import { generateSlug } from '../utils/formatSlug.js';
import { sendSuccess } from '../utils/apiResponse.js';

// @desc    Tạo danh mục (Hỗ trợ 2 cấp)
// @route   POST /api/categories
export const createCategory = async (req, res) => {
    const { name, description, parent } = req.body;

    if (!name) { res.status(400); throw new Error('Tên danh mục là bắt buộc'); }
    const slug = generateSlug(name);

    if (parent) {
        const parentCat = await Category.findById(parent);
        if (!parentCat) { res.status(404); throw new Error('Danh mục cha không tồn tại'); }
        // Chỉ cho phép gắn vào danh mục gốc (không có parent) để giữ đúng 2 cấp
        if (parentCat.parent) {
            res.status(400); throw new Error('Hệ thống chỉ hỗ trợ tối đa 2 cấp danh mục');
        }
    }

    const category = await Category.create({ name, slug, description, parent: parent || null });
    return sendSuccess(res, 201, 'Tạo danh mục thành công', category);
};

// @desc    Cập nhật danh mục (Kiểm tra ràng buộc cấp độ & Sản phẩm)
// @route   PUT /api/categories/:id
export const updateCategory = async (req, res) => {
    const { name, description, parent } = req.body;
    const category = await Category.findById(req.params.id);
    if (!category) { res.status(404); throw new Error('Không tìm thấy danh mục'); }

    // Xử lý thay đổi cấp độ (Logic quan trọng)
    if (parent !== undefined) {
        const newParentId = parent || null;

        if (newParentId === null) {
            // Trường hợp 1: Muốn chuyển thành danh mục Gốc (Level 1)
            // Kiểm tra: Nếu đã có sản phẩm thì KHÔNG được làm gốc
            const hasProducts = await Product.exists({ category: category._id });
            if (hasProducts) {
                res.status(400); throw new Error('Danh mục đã có sản phẩm không thể chuyển thành danh mục gốc');
            }
        } else {
            // Trường hợp 2: Muốn chuyển thành danh mục Con (Level 2)
            // Kiểm tra: Nếu nó đang có danh mục con thì không được "xuống cấp"
            const hasChildren = await Category.exists({ parent: category._id });
            if (hasChildren) {
                res.status(400); throw new Error('Danh mục đang chứa danh mục con không thể chuyển cấp');
            }
            // Kiểm tra: Danh mục cha mới phải là danh mục gốc
            const targetParent = await Category.findById(newParentId);
            if (targetParent && targetParent.parent) {
                res.status(400); throw new Error('Danh mục cha phải là danh mục gốc (Level 1)');
            }
        }
        category.parent = newParentId;
    }

    if (name) {
        category.name = name;
        category.slug = generateSlug(name);
    }
    if (description !== undefined) category.description = description;

    const updatedCategory = await category.save();
    return sendSuccess(res, 200, 'Cập nhật danh mục thành công', updatedCategory);
};

// @desc    Lấy tất cả danh mục (Dàn phẳng hoặc theo cây ở FE)
// @route   GET /api/categories
export const getCategories = async (req, res) => {
    const categories = await Category.find().populate('parent', 'name').sort({ createdAt: -1 });
    return sendSuccess(res, 200, 'Lấy danh mục thành công', categories);
};

// @desc    Xóa danh mục
// @route   DELETE /api/categories/:id
export const deleteCategory = async (req, res) => {
    const categoryId = req.params.id;

    // 1. Kiểm tra danh mục con
    const hasChildren = await Category.exists({ parent: categoryId });
    if (hasChildren) {
        res.status(400); throw new Error('Vui lòng xóa các danh mục con trước');
    }

    // 2. Kiểm tra sản phẩm đang thuộc danh mục này
    const hasProducts = await Product.exists({ category: categoryId });
    if (hasProducts) {
        res.status(400); throw new Error('Danh mục đang chứa sản phẩm, không thể xóa');
    }

    await Category.findByIdAndDelete(categoryId);
    return sendSuccess(res, 200, 'Xóa danh mục thành công');
};