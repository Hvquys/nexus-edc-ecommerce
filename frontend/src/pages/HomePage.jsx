import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
// Đã xóa import useUserStore và useCartStore ở đây vì Header lo việc đó rồi
import Header from '../components/Header';
import Footer from '../components/Footer';

function HomePage() {
    const [searchTerm, setSearchTerm] = useState('');
    const [products, setProducts] = useState([]);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await fetch('http://localhost:5000/api/products');
                const data = await response.json();
                setProducts(data);
            } catch (error) {
                console.error('Lỗi khi lấy dữ liệu:', error);
            }
        };

        fetchProducts();
    }, []);

    const filteredProducts = products.filter((product) =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="min-h-screen flex flex-col">
            {/* 1. GỌI HEADER VÀ TRUYỀN DỮ LIỆU TÌM KIẾM CHO NÓ */}
            <Header searchTerm={searchTerm} setSearchTerm={setSearchTerm} />

            {/* 2. BODY */}
            <main className="grow max-w-6xl mx-auto px-4 py-8 w-full">
                <div className="flex justify-between items-end mb-6 border-b pb-2">
                    <h2 className="text-xl font-semibold text-nx-text">
                        {searchTerm ? `Kết quả tìm kiếm cho: "${searchTerm}"` : 'Tất cả sản phẩm'}
                    </h2>
                    <span className="text-nx-gray text-sm font-medium">{filteredProducts.length} sản phẩm</span>
                </div>

                {filteredProducts.length === 0 ? (
                    <div className="text-center py-20">
                        <p className="text-xl text-nx-gray mb-2">Không tìm thấy sản phẩm "{searchTerm}"</p>
                        <button onClick={() => setSearchTerm('')} className="text-nx-primary hover:underline">Xóa tìm kiếm</button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredProducts.map((product) => (
                            <div key={product._id} className="bg-nx-surface rounded-xl overflow-hidden shadow-sm hover:shadow-md transition duration-300 flex flex-col border border-gray-100">
                                <Link to={`/product/${product._id}`}>
                                    <img src={product.image} alt={product.name} className="w-full h-64 object-cover hover:opacity-90 transition"/>
                                </Link>
                                <div className="p-5 flex flex-col grow">
                                    <p className="text-sm text-nx-gray mb-1 uppercase tracking-wider font-semibold">{product.category}</p>
                                    <Link to={`/product/${product._id}`}>
                                        <h3 className="text-lg font-bold text-nx-text mb-2 line-clamp-1 hover:text-nx-primary transition">{product.name}</h3>
                                    </Link>
                                    <p className="text-nx-gray text-sm mb-4 line-clamp-2">{product.description}</p>
                                    <div className="flex justify-between items-center mt-auto pt-4 border-t border-gray-100">
                                        <span className="text-lg font-bold text-nx-primary">{product.price.toLocaleString('vi-VN')}đ</span>
                                        <button className="bg-nx-primary text-white px-4 py-2 rounded-lg font-medium hover:bg-nx-primary-hover active:scale-95">Mua ngay</button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>

            {/* 3. GỌI FOOTER */}
            <Footer />
        </div>
    );
}

export default HomePage;