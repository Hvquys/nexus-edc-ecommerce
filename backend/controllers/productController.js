import Product from '../models/productModel.js';
import { generateSlug } from '../utils/formatSlug.js';
import { sendSuccess } from '../utils/apiResponse.js';
import cloudinary from '../config/cloudinary.js';

// =====================================================================
// 1. TẠO SẢN PHẨM (Hỗ trợ Nháp & Xuất bản)
// @route   POST /api/products
// =====================================================================
export const createProduct = async (req, res) => {
    const { name, status, category, brand, price, images } = req.body;

    if (!name) { res.status(400); throw new Error('Tên sản phẩm là bắt buộc'); }

    // --- LOGIC KIỂM TRA KHI XUẤT BẢN (PUBLISHED) ---
    if (status === 'published') {
        const errors = [];
        if (!category) errors.push('Danh mục');
        if (!brand) errors.push('Nhãn hàng');
        if (!price || price <= 0) errors.push('Giá bán hợp lệ');
        if (!images || images.length === 0) errors.push('Ít nhất 1 hình ảnh');

        if (errors.length > 0) {
            res.status(400);
            throw new Error(`Để xuất bản, vui lòng bổ sung: ${errors.join(', ')}`);
        }
    }

    const slug = generateSlug(name);

    // Kiểm tra trùng tên
    const productExists = await Product.findOne({ slug });
    if (productExists) { res.status(400); throw new Error('Tên sản phẩm đã tồn tại'); }

    const product = await Product.create({
        ...req.body,
        slug,
        status: status || 'draft',
        // Tự động bật hiển thị nếu xuất bản (trừ khi Frontend gửi isActive cụ thể)
        isActive: req.body.isActive !== undefined ? req.body.isActive : (status === 'published')
    });

    return sendSuccess(res, 201, 'Tạo sản phẩm thành công', product);
};

// =====================================================================
// 2. CẬP NHẬT SẢN PHẨM
// @route   PUT /api/products/:id
// =====================================================================
export const updateProduct = async (req, res) => {
    const { name, status, category, brand, price, images } = req.body;
    const product = await Product.findById(req.params.id);

    if (!product) { res.status(404); throw new Error('Không tìm thấy sản phẩm'); }

    // --- LOGIC KIỂM TRA KHI XUẤT BẢN ---
    if (status === 'published') {
        const errors = [];
        // Kiểm tra dữ liệu mới gửi lên HOẶC dữ liệu cũ đã có trong DB
        if (!category && !product.category) errors.push('Danh mục');
        if (!brand && !product.brand) errors.push('Nhãn hàng');
        if ((price === undefined || price <= 0) && product.price <= 0) errors.push('Giá bán hợp lệ');
        if ((!images || images.length === 0) && product.images.length === 0) errors.push('Ít nhất 1 hình ảnh');

        if (errors.length > 0) {
            res.status(400);
            throw new Error(`Để xuất bản, vui lòng bổ sung: ${errors.join(', ')}`);
        }
    }

    // Xử lý dọn rác Cloudinary nếu Admin XÓA BỚT ảnh
    if (images && images.length >= 0) {
        const incomingPublicIds = images.map(img => img.public_id);
        const imagesToDelete = product.images.filter(img => !incomingPublicIds.includes(img.public_id));

        for (const img of imagesToDelete) {
            await cloudinary.uploader.destroy(img.public_id);
        }
    }

    if (name) req.body.slug = generateSlug(name);

    const updatedProduct = await Product.findByIdAndUpdate(
        req.params.id,
        { $set: req.body },
        { new: true, runValidators: true }
    );

    return sendSuccess(res, 200, 'Cập nhật sản phẩm thành công', updatedProduct);
};

// =====================================================================
// 3. LẤY DANH SÁCH SẢN PHẨM (Universal)
// @route   GET /api/products
// =====================================================================
export const getProducts = async (req, res) => {
    const {
        keyword, category, brand, minPrice, maxPrice,
        sort, status, isActive, page = 1, limit = 12
    } = req.query;

    let query = {};

    // Bộ lọc cơ bản
    if (keyword) query.name = { $regex: keyword, $options: 'i' };
    if (category) query.category = category;
    if (brand) query.brand = brand;
    if (status) query.status = status;
    if (isActive !== undefined) query.isActive = isActive === 'true';

    // Lọc giá
    if (minPrice || maxPrice) {
        query.price = {};
        if (minPrice) query.price.$gte = Number(minPrice);
        if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    // Logic Sắp xếp
    let sortOptions = { createdAt: -1 };
    if (sort === 'price-asc') sortOptions = { price: 1 };
    if (sort === 'price-desc') sortOptions = { price: -1 };
    if (sort === 'name-az') sortOptions = { name: 1 };
    if (sort === 'name-za') sortOptions = { name: -1 };

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Product.countDocuments(query);

    const products = await Product.find(query)
        .populate('category', 'name slug')
        .populate('brand', 'name slug logo')
        .sort(sortOptions)
        .skip(skip)
        .limit(Number(limit));

    return sendSuccess(res, 200, 'Lấy danh sách thành công', {
        products,
        pagination: {
            page: Number(page),
            limit: Number(limit),
            totalPages: Math.ceil(total / limit),
            totalItems: total
        }
    });
};

// =====================================================================
// 4. LẤY CHI TIẾT SẢN PHẨM THEO SLUG (Cho Storefront)
// @route   GET /api/products/slug/:slug
// =====================================================================
export const getProductBySlug = async (req, res) => {
    const product = await Product.findOne({ slug: req.params.slug, status: 'published', isActive: true })
        .populate('category', 'name slug')
        .populate('brand', 'name slug logo');

    if (!product) { res.status(404); throw new Error('Không tìm thấy sản phẩm'); }
    return sendSuccess(res, 200, 'Lấy chi tiết sản phẩm thành công', product);
};

// =====================================================================
// 5. LẤY CHI TIẾT SẢN PHẨM THEO ID (Cho Admin Edit)
// @route   GET /api/products/:id
// =====================================================================
export const getProductById = async (req, res) => {
    const product = await Product.findById(req.params.id)
        .populate('category', 'name')
        .populate('brand', 'name');

    if (!product) { res.status(404); throw new Error('Không tìm thấy sản phẩm'); }
    return sendSuccess(res, 200, 'Lấy chi tiết sản phẩm thành công', product);
};

// =====================================================================
// 6. XÓA SẢN PHẨM (ADMIN)
// @route   DELETE /api/products/:id
// =====================================================================
export const deleteProduct = async (req, res) => {
    const product = await Product.findById(req.params.id);
    if (!product) { res.status(404); throw new Error('Không tìm thấy sản phẩm'); }

    // Dọn sạch ảnh trên Cloudinary
    if (product.images && product.images.length > 0) {
        for (const img of product.images) {
            await cloudinary.uploader.destroy(img.public_id);
        }
    }

    await Product.findByIdAndDelete(req.params.id);
    return sendSuccess(res, 200, 'Xóa sản phẩm vĩnh viễn thành công');
};