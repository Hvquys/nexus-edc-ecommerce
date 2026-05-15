export const getEmailTemplate = (templateName, data) => {
    switch (templateName) {
        case 'OTP_REGISTER':
            return {
                subject: 'Mã xác thực đăng ký tài khoản - NEXUS EDC',
                html: `
                    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
                        <h2 style="color: #333;">Chào mừng bạn đến với NEXUS EDC</h2>
                        <p>Mã xác thực (OTP) để đăng ký tài khoản của bạn là:</p>
                        <h1 style="color: #10b981; font-size: 32px; letter-spacing: 2px;">${data.otpCode}</h1>
                        <p>Mã này sẽ hết hạn sau 5 phút. Nếu bạn không yêu cầu đăng ký, vui lòng bỏ qua email này.</p>
                    </div>
                `
            };
        case 'OTP_FORGOT_PASSWORD':
            return {
                subject: 'Khôi phục mật khẩu - NEXUS EDC',
                html: `
                    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
                        <h2 style="color: #d9534f;">Yêu cầu đặt lại mật khẩu</h2>
                        <p>Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản của bạn. Mã xác thực của bạn là:</p>
                        <h1 style="color: #10b981; font-size: 32px; letter-spacing: 2px;">${data.otpCode}</h1>
                        <p>Mã này sẽ hết hạn sau 5 phút. Tuyệt đối không chia sẻ mã này cho bất kỳ ai.</p>
                    </div>
                `
            };
        case 'WELCOME_USER':
            return {
                subject: 'Đăng ký thành công! Chào mừng đến NEXUS EDC',
                html: `
                    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
                        <h2 style="color: #10b981;">Chào ${data.name},</h2>
                        <p>Tài khoản của bạn đã được tạo thành công. Bây giờ bạn có thể bắt đầu mua sắm những sản phẩm công nghệ mới nhất tại hệ thống của chúng tôi.</p>
                    </div>
                `
            };
        // Sau này có thể thêm case 'ORDER_CONFIRMATION', 'PASSWORD_CHANGED', v.v.
        default:
            throw new Error('Template email không tồn tại');
    }
};