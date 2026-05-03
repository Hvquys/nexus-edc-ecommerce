import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useUserStore = create()(
    persist(
        (set) => ({
            // Lưu trữ thông tin người dùng (tên, email, token...)
            userInfo: null,

            // Hàm lưu thông tin khi đăng nhập thành công
            login: (userData) => {
                set({ userInfo: userData });
            },

            // Hàm xóa thông tin khi bấm Đăng xuất
            logout: () => {
                set({ userInfo: null });
            }
        }),
        {
            name: 'nexus-user-storage', // Tên ổ khóa lưu trong LocalStorage
        }
    )
);