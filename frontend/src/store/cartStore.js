import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import api from '../utils/api';
import { useAuthStore } from './authStore';
import toast from 'react-hot-toast';

export const useCartStore = create(
    persist(
        (set, get) => ({
            cartItems: [],

            // --- HÀM BÍ MẬT: Đồng bộ ngầm lên DB (Chỉ gửi _id và qty cho nhẹ) ---
            _syncToDb: async () => {
                const { accessToken } = useAuthStore.getState();
                if (!accessToken) return;

                try {
                    // Lọc mảng chỉ lấy dữ liệu cần thiết để gửi lên Backend
                    const itemsToSync = get().cartItems.map(item => ({
                        _id: item._id,
                        qty: item.qty
                    }));
                    await api.post('/cart', { cartItems: itemsToSync });
                } catch (error) {
                    console.error('Lỗi đồng bộ giỏ hàng ngầm:', error);
                }
            },

            // --- GỌI KHI VỪA LOGIN XONG (SMART MERGE) ---
            syncOnLogin: async () => {
                try {
                    const currentLocalItems = get().cartItems.map(item => ({
                        _id: item._id,
                        qty: item.qty
                    }));
                    // Backend sẽ xử lý gộp và trả về mảng giỏ hàng chuẩn
                    const { data } = await api.post('/cart', { cartItems: currentLocalItems });
                    set({ cartItems: data.data });
                } catch (error) {
                    console.error('Lỗi đồng bộ giỏ hàng khi login:', error);
                }
            },

            addToCart: (product, qty = 1) => {
                const currentItems = get().cartItems;
                const existingItem = currentItems.find(item => item._id === product._id);

                if (existingItem) {
                    if (existingItem.qty + qty > product.countInStock) {
                        return toast.error(`Rất tiếc, kho chỉ còn ${product.countInStock} sản phẩm`);
                    }
                    set({
                        cartItems: currentItems.map(item =>
                            item._id === product._id ? { ...item, qty: item.qty + qty } : item
                        )
                    });
                } else {
                    if (qty > product.countInStock) {
                        return toast.error('Số lượng vượt quá tồn kho');
                    }
                    set({ cartItems: [...currentItems, { ...product, qty }] });
                }

                toast.success('Đã thêm vào giỏ hàng');
                get()._syncToDb();
            },

            removeFromCart: (productId) => {
                set({
                    cartItems: get().cartItems.filter(item => item._id !== productId)
                });
                toast.success('Đã xóa sản phẩm khỏi giỏ');
                get()._syncToDb();
            },

            updateQuantity: (productId, qty) => {
                const currentItems = get().cartItems;
                const itemToUpdate = currentItems.find(item => item._id === productId);

                if (!itemToUpdate) return;

                let newQty = Number(qty);
                // Chặn cứng logic nhập lố hoặc nhập số âm
                if (newQty > itemToUpdate.countInStock) {
                    toast.error(`Kho chỉ còn ${itemToUpdate.countInStock} sản phẩm`);
                    newQty = itemToUpdate.countInStock;
                } else if (newQty < 1) {
                    newQty = 1;
                }

                set({
                    cartItems: currentItems.map(item =>
                        item._id === productId ? { ...item, qty: newQty } : item
                    )
                });
                get()._syncToDb();
            },

            clearCart: () => {
                set({ cartItems: [] });
                get()._syncToDb();
            },

        }),
        {
            name: 'nexus-cart-store',
            storage: createJSONStorage(() => localStorage),
        }
    )
);