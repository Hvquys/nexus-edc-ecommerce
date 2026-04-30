import { useParams, Link } from 'react-router-dom';
import { products } from '../data';
import { useCartStore } from '../store/cartStore';

function ProductDetailPage() {
    // useParams() là ma thuật để lấy cái ID trên URL (đường dẫn) xuống
    const { id } = useParams();

    // Hàm .find() đi tìm sản phẩm có _id khớp với id trên URL
    const product = products.find((p) => p._id === id);

    const addToCart = useCartStore((state) => state.addToCart);
    const totalItems = useCartStore((state) => state.getTotalItems());

    // Nếu nhập bừa 1 cái ID không có thật, báo lỗi ngay
    if (!product) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-nx-bg">
                <h2 className="text-2xl font-bold text-nx-text mb-4">Không tìm thấy sản phẩm!</h2>
                <Link to="/" className="text-nx-primary hover:underline">Quay lại Trang chủ</Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col bg-nx-bg">
            {/* HEADER ĐƠN GIẢN */}
            <header className="bg-nx-surface shadow-sm py-4">
                <div className="max-w-6xl mx-auto px-4 flex justify-between items-center">
                    <Link to="/" className="text-2xl font-bold text-nx-primary tracking-wider">NEXUS EDC</Link>
                    <Link to="/cart" className="font-medium text-nx-text hover:text-nx-primary">
                        Giỏ hàng ({totalItems})
                    </Link>
                </div>
            </header>

            {/* CHI TIẾT SẢN PHẨM */}
            <main className="grow max-w-6xl mx-auto px-4 py-12 w-full">
                {/* Nút quay lại */}
                <Link to="/" className="inline-block mb-6 text-nx-gray hover:text-nx-primary font-medium transition">
                    &larr; Quay lại cửa hàng
                </Link>

                {/* Lưới 2 cột: Trái là Ảnh, Phải là Thông tin */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 bg-nx-surface p-6 md:p-10 rounded-2xl shadow-sm border border-gray-100">

                    {/* Cột Trái: Ảnh */}
                    <div className="rounded-xl overflow-hidden bg-gray-100">
                        <img src={product.image} alt={product.name} className="w-full h-full object-cover aspect-square" />
                    </div>

                    {/* Cột Phải: Thông tin chi tiết */}
                    <div className="flex flex-col justify-center">
                        <p className="text-sm font-bold text-nx-gray uppercase tracking-widest mb-2">{product.category}</p>
                        <h1 className="text-3xl md:text-4xl font-bold text-nx-text mb-4">{product.name}</h1>

                        {/* Đánh giá (Giả lập sao) */}
                        <div className="flex items-center gap-2 mb-6">
                            <span className="text-yellow-400 text-xl">★★★★★</span>
                            <span className="text-nx-gray font-medium">{product.rating} ({product.numReviews} đánh giá)</span>
                        </div>

                        <p className="text-nx-primary text-3xl font-bold mb-6">{product.price.toLocaleString('vi-VN')}đ</p>

                        <p className="text-nx-gray leading-relaxed mb-8 text-lg">
                            {product.description}
                        </p>

                        {/* Trạng thái kho & Nút Thêm vào giỏ */}
                        <div className="border-t border-gray-100 pt-8 mt-auto">
                            <p className={`mb-4 font-semibold ${product.countInStock > 0 ? 'text-green-600' : 'text-red-500'}`}>
                                Trạng thái: {product.countInStock > 0 ? `Còn hàng (${product.countInStock})` : 'Hết hàng'}
                            </p>

                            <button
                                onClick={() => addToCart(product)} /* THÊM DÒNG NÀY */
                                disabled={product.countInStock === 0}
                                className={`w-full py-4 rounded-xl font-bold text-lg transition active:scale-95 ${
                                    product.countInStock > 0
                                        ? 'bg-nx-primary text-white hover:bg-nx-primary-hover shadow-lg shadow-green-100'
                                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                }`}
                            >
                                THÊM VÀO GIỎ HÀNG
                            </button>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}

export default ProductDetailPage;