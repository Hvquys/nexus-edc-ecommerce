import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { useCartStore } from './cartStore';

export const useAuthStore = create(
    persist(
        (set) => ({
            userInfo: null,
            accessToken: null,
            isLoading: false,

            // Hàm lưu token riêng biệt
            setAccessToken: (token) => {
                set({ accessToken: token });
            },

            // Hành động Đăng nhập
            login: async (email, password) => {
                set({ isLoading: true });
                try {
                    const { data } = await api.post('/auth/login', { email, password });

                    set({
                        userInfo: data.data,
                        accessToken: data.data.accessToken,
                        isLoading: false
                    });

                    toast.success('Đăng nhập thành công!');

                    useCartStore.getState().syncOnLogin();
                    return true;
                } catch (error) {
                    set({ isLoading: false });
                    toast.error(error.response?.data?.message || 'Lỗi đăng nhập');
                    return false;
                }
            },

            // Hành động Đăng xuất
            logout: async () => {
                try {
                    await api.post('/auth/logout');
                } catch (error) {
                    console.error('Lỗi khi logout API', error);
                } finally {
                    set({ userInfo: null, accessToken: null });

                    useCartStore.getState().clearCart();
                    toast.success('Đã đăng xuất');
                }
            }
        }),
        {
            name: 'nexus-auth-store', // Key lưu trong LocalStorage
            storage: createJSONStorage(() => localStorage),
            // Bỏ qua isLoading để không bị lỗi kẹt loading khi F5 trình duyệt
            partialize: (state) => ({
                userInfo: state.userInfo,
                accessToken: state.accessToken
            }),
        }
    )
);