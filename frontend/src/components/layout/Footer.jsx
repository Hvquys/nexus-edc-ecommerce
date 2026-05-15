import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';
import { FaFacebook, FaInstagram, FaYoutube } from 'react-icons/fa';

export default function Footer() {
    return (
        <footer className="bg-gray-900 text-gray-300 pt-16 pb-8 border-t-4 border-primary-500">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8 mb-12">

                    {/* Cột 1: Thông tin thương hiệu */}
                    <div className="space-y-4">
                        <Link to="/" className="flex items-center gap-2 mb-4">
                            <div className="w-8 h-8 bg-primary-600 rounded flex items-center justify-center text-white font-black text-xl">N</div>
                            <span className="font-extrabold text-2xl tracking-tight text-white">
                                NEXUS <span className="text-primary-500">EDC</span>
                            </span>
                        </Link>
                        <p className="text-sm text-gray-400 leading-relaxed">
                            NEXUS EDC tự hào là điểm đến tin cậy, uy tín cung cấp các trang thiết bị mang theo hàng ngày (Everyday Carry), dao sinh tồn và đèn pin chiến thuật uy tín nhất Việt Nam. Bền bỉ, tinh gọn và luôn sẵn sàng cho mọi tình huống.
                        </p>
                        <div className="flex items-center gap-4 pt-2">
                            <a href="#" className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center hover:bg-primary-600 hover:text-white transition-colors"><FaFacebook size={18}/></a>
                            <a href="#" className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center hover:bg-primary-600 hover:text-white transition-colors"><FaInstagram size={18}/></a>
                            <a href="#" className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center hover:bg-primary-600 hover:text-white transition-colors"><FaYoutube size={18}/></a>
                        </div>
                    </div>

                    {/* Cột 2: Danh mục */}
                    <div>
                        <h3 className="text-white font-bold text-lg mb-4 uppercase tracking-wider">Danh mục</h3>
                        <ul className="space-y-3 text-sm">
                            <li><Link to="/products?category=dao" className="hover:text-primary-500 transition-colors">Dao & Công cụ đa năng</Link></li>
                            <li><Link to="/products?category=den-pin" className="hover:text-primary-500 transition-colors">Đèn pin siêu sáng</Link></li>
                            <li><Link to="/products?category=balo" className="hover:text-primary-500 transition-colors">Balo & Túi phụ kiện</Link></li>
                            <li><Link to="/products?category=sinh-ton" className="hover:text-primary-500 transition-colors">Đồ sinh tồn cắm trại</Link></li>
                        </ul>
                    </div>

                    {/* Cột 3: Hỗ trợ khách hàng */}
                    <div>
                        <h3 className="text-white font-bold text-lg mb-4 uppercase tracking-wider">Hỗ trợ</h3>
                        <ul className="space-y-3 text-sm">
                            <li><Link to="#" className="hover:text-primary-500 transition-colors">Chính sách bảo hành trọn đời</Link></li>
                            <li><Link to="#" className="hover:text-primary-500 transition-colors">Chính sách đổi trả 30 ngày</Link></li>
                            <li><Link to="#" className="hover:text-primary-500 transition-colors">Phương thức thanh toán</Link></li>
                            <li><Link to="#" className="hover:text-primary-500 transition-colors">Câu hỏi thường gặp (FAQ)</Link></li>
                        </ul>
                    </div>

                    {/* Cột 4: Liên hệ */}
                    <div>
                        <h3 className="text-white font-bold text-lg mb-4 uppercase tracking-wider">Liên hệ</h3>
                        <ul className="space-y-4 text-sm">
                            <li className="flex items-start gap-3">
                                <MapPin size={18} className="text-primary-500 flex-shrink-0 mt-0.5" />
                                <span>123 Đường Sinh Tồn, Quận 1, TP. Hồ Chí Minh</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <Phone size={18} className="text-primary-500 flex-shrink-0" />
                                <span>0987.654.321 (Zalo/Hotline 24/7)</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <Mail size={18} className="text-primary-500 flex-shrink-0" />
                                <span>support@nexusedc.vn</span>
                            </li>
                        </ul>
                    </div>

                </div>

                {/* Dòng Copyright */}
                <div className="pt-8 border-t border-gray-800 text-center text-sm text-gray-500">
                    <p>&copy; {new Date().getFullYear()} NEXUS EDC. Bảo lưu mọi quyền. Thiết kế bởi Bạn.</p>
                </div>
            </div>
        </footer>
    );
}