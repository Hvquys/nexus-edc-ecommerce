import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useCartStore = create()(
    persist(
        (set, get) => ({
            cartItems: [],
            shippingAddress: {},
            paymentMethod: 'COD',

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
            },

            // 2. TÍNH NĂNG MỚI: Hàm lưu địa chỉ giao hàng
            saveShippingAddress: (address) => {
                set({ shippingAddress: address });
            },

            // 2. TÍNH NĂNG MỚI: Hàm lưu phương thức thanh toán
            savePaymentMethod: (method) => {
                set({ paymentMethod: method });
            },

            // TÍNH NĂNG MỚI: Xóa sạch giỏ hàng sau khi thanh toán xong
            clearCartItems: () => {
                set({ cartItems: [] });
            }
        }),
        {
            name: 'nexus-cart-storage',
        }
    )
);