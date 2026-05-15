import { X, Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useCartStore } from '../../store/cartStore';
import Button from '../common/Button';

export default function CartDrawer({ isOpen, onClose }) {
    const { cartItems, updateQuantity, removeFromCart } = useCartStore();
    const navigate = useNavigate();

    // Tính tổng tiền giỏ hàng (Ưu tiên discountPrice)
    const totalPrice = cartItems.reduce((acc, item) => {
        const priceToUse = item.discountPrice > 0 ? item.discountPrice : item.price;
        return acc + priceToUse * item.qty;
    }, 0);

    const handleCheckout = () => {
        onClose();
        navigate('/shipping');
    };

    const formatPrice = (price) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
    };

    return (
        <>
            {/* Lớp phủ đen */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 transition-opacity backdrop-blur-sm"
                    onClick={onClose}
                />
            )}

            {/* Khung Drawer */}
            <div className={`fixed top-0 right-0 h-full w-full sm:w-[400px] bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-out ${isOpen ? 'translate-x-0' : 'translate-x-full'} flex flex-col`}>

                <div className="flex items-center justify-between p-4 border-b border-gray-100 bg-gray-50/50">
                    <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                        <ShoppingBag size={20} className="text-primary-600" />
                        Giỏ hàng của bạn
                    </h2>
                    <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-200 rounded-full transition-colors">
                        <X size={20} />
                    </button>
                </div>

                <div className="flex-grow overflow-y-auto p-4 space-y-4 custom-scrollbar">
                    {cartItems.length === 0 ? (
                        <div className="text-center text-gray-500 mt-20">
                            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                <ShoppingBag size={32} className="text-gray-300" />
                            </div>
                            <p className="font-medium text-gray-600">Giỏ hàng đang trống.</p>
                            <Button variant="outline" className="mt-4" onClick={onClose}>Tiếp tục mua sắm</Button>
                        </div>
                    ) : (
                        cartItems.map((item) => {
                            const priceToUse = item.discountPrice > 0 ? item.discountPrice : item.price;
                            const isMaxStock = item.qty >= item.countInStock;

                            return (
                                <div key={item._id} className="flex gap-4 border-b border-gray-100 pb-4 relative group">
                                    {/* Sửa cấu trúc truy xuất Ảnh */}
                                    <Link to={`/product/${item.slug}`} onClick={onClose} className="w-20 h-20 flex-shrink-0 bg-gray-50 rounded-lg border border-gray-100 overflow-hidden">
                                        <img src={item.images && item.images.length > 0 ? item.images[0].url : '/placeholder.jpg'} alt={item.name} className="w-full h-full object-cover mix-blend-multiply" />
                                    </Link>

                                    <div className="flex-col flex-grow justify-between flex">
                                        <div className="pr-6">
                                            <Link to={`/product/${item.slug}`} onClick={onClose}>
                                                <h3 className="text-sm font-semibold text-gray-800 line-clamp-2 hover:text-primary-600 transition-colors">{item.name}</h3>
                                            </Link>
                                            <p className="text-primary-600 font-bold text-sm mt-1">
                                                {formatPrice(priceToUse)}
                                            </p>
                                        </div>

                                        <div className="flex items-center justify-between mt-2">
                                            <div className="flex items-center border border-gray-200 rounded-md bg-white">
                                                <button
                                                    onClick={() => updateQuantity(item._id, item.qty - 1)}
                                                    className="px-2.5 py-1 text-gray-600 hover:bg-gray-100"
                                                ><Minus size={14} /></button>
                                                <span className="px-3 text-sm font-medium border-x border-gray-200">{item.qty}</span>
                                                <button
                                                    onClick={() => updateQuantity(item._id, item.qty + 1)}
                                                    className={`px-2.5 py-1 ${isMaxStock ? 'text-gray-300 bg-gray-50 cursor-not-allowed' : 'text-gray-600 hover:bg-gray-100'}`}
                                                    disabled={isMaxStock}
                                                ><Plus size={14} /></button>
                                            </div>
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => removeFromCart(item._id)}
                                        className="absolute top-0 right-0 text-gray-400 hover:text-red-500 p-1.5 hover:bg-red-50 rounded transition-colors"
                                    ><Trash2 size={16} /></button>
                                </div>
                            );
                        })
                    )}
                </div>

                {cartItems.length > 0 && (
                    <div className="p-5 border-t border-gray-100 bg-white shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
                        <div className="flex items-end justify-between mb-4">
                            <span className="font-medium text-gray-600 text-sm">Tổng cộng:</span>
                            <span className="text-xl font-bold text-primary-600">{formatPrice(totalPrice)}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <Link to="/cart" onClick={onClose} className="w-full">
                                <Button variant="outline" className="w-full text-primary-600 border-primary-200 hover:bg-primary-50">Xem giỏ hàng</Button>
                            </Link>
                            <Button variant="primary" onClick={handleCheckout} className="w-full bg-primary-600 hover:bg-primary-700">
                                Thanh toán
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}