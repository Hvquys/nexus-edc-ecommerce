// Hàm trả về khi API thành công
export const sendSuccess = (res, statusCode = 200, message = 'Thành công', data = null) => {
    // Luôn có success và message
    const response = {
        success: true,
        message: message,
    };

    // Nếu có dữ liệu đi kèm (ví dụ: thông tin user, danh sách sản phẩm) thì mới nhét vào
    if (data !== null) {
        response.data = data;
    }

    return res.status(statusCode).json(response);
};