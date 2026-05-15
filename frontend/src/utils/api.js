import axios from 'axios';
import { useAuthStore } from '../store/authStore';

const api = axios.create({
    baseURL: 'http://localhost:5000/api',
    withCredentials: true,
    headers: { 'Content-Type': 'application/json' },
});

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        // 1. NGĂN CHẶN SPAM: Bỏ qua API refresh VÀ API login
        // Để Frontend có thể nhận đúng thông báo lỗi "Sai mật khẩu"
        if (originalRequest.url === '/auth/refresh' || originalRequest.url === '/auth/login') {
            return Promise.reject(error);
        }

        // 2. Chỉ xoay vòng token đối với các API yêu cầu xác thực (như lấy Profile, Admin...)
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;
            try {
                const { data } = await api.post('/auth/refresh');
                const newAccessToken = data.data.accessToken;

                useAuthStore.getState().setAccessToken(newAccessToken);
                originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
                return api(originalRequest);

            } catch (refreshError) {
                useAuthStore.setState({ userInfo: null, accessToken: null });
                window.location.href = '/login';
                return Promise.reject(refreshError);
            }
        }
        return Promise.reject(error);
    }
);

api.interceptors.request.use((config) => {
    const token = useAuthStore.getState().accessToken;
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default api;