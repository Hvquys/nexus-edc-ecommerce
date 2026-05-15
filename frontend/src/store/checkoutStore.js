import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useCheckoutStore = create(
    persist(
        (set) => ({
            shippingAddress: {
                receiverName: '',
                phone: '',
                province: '',
                district: '',
                ward: '',
                detail: ''
            },
            paymentMethod: 'COD', // Mặc định là COD

            saveShippingAddress: (data) => set({ shippingAddress: data }),
            savePaymentMethod: (method) => set({ paymentMethod: method }),

            clearCheckout: () => set({
                shippingAddress: { receiverName: '', phone: '', province: '', district: '', ward: '', detail: '' },
                paymentMethod: 'COD'
            })
        }),
        { name: 'nexus-checkout-storage' }
    )
);