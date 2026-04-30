import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useCartStore = create()(
    persist(
        (set, get) => ({
            cartItems: [],

            addToCart: (product) => {
                const cart = get().cartItems;
                const existingItem = cart.find(item => item._id === product._id);

                if (existingItem) {
                    set({
                        cartItems: cart.map(item =>
                            item._id === product._id ? { ...item, qty: item.qty + 1 } : item
                        )
                    });
                } else {
                    set({ cartItems: [...cart, { ...product, qty: 1 }] });
                }
            },

            // TÍNH NĂNG MỚI: Xóa sản phẩm khỏi giỏ
            removeFromCart: (productId) => {
                set({
                    cartItems: get().cartItems.filter(item => item._id !== productId)
                });
            },

            // TÍNH NĂNG MỚI: Cập nhật số lượng khi khách bấm nút tăng/giảm
            updateQuantity: (productId, newQty) => {
                set({
                    cartItems: get().cartItems.map(item =>
                        item._id === productId ? { ...item, qty: Number(newQty) } : item
                    )
                });
            },

            getTotalItems: () => {
                const cart = get().cartItems;
                return cart.reduce((total, item) => total + item.qty, 0);
            }
        }),
        {
            name: 'nexus-cart-storage',
        }
    )
);