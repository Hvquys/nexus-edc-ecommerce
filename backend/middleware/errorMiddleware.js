// Bắt lỗi khi người dùng gõ sai đường dẫn API (VD: /api/xyz)
const notFound = (req, res, next) => {
    const error = new Error(`Không tìm thấy đường dẫn - ${req.originalUrl}`);
    res.status(404);
    next(error);
};

// Gom tất cả các lỗi crash hệ thống trả về file JSON gọn gàng
const errorHandler = (err, req, res, next) => {
    let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
    let message = err.message;

    if (err.name === 'CastError' && err.kind === 'ObjectId') {
        message = 'Không tìm thấy dữ liệu (ID không hợp lệ)';
        statusCode = 404;
    }

    // Trả về đúng form chuẩn có success: false
    res.status(statusCode).json({
        success: false,
        message: message,
        // Chỉ hiện stack trace ở môi trường dev
        stack: process.env.NODE_ENV === 'production' ? null : err.stack,
    });
};

export { notFound, errorHandler };