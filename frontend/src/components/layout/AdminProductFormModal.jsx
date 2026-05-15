import { useState } from 'react';
import { UploadCloud, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../utils/api.js';
import Modal from '../common/Modal';
import Button from '../common/Button';

// 1. Hằng số tĩnh định nghĩa bên ngoài để tránh dependency loop và tối ưu bộ nhớ
const INITIAL_STATE = {
    name: '',
    brand: '',
    price: '',
    discountPrice: 0,
    countInStock: '',
    category: '',
    description: '',
    images: [],
    isFeatured: false,
    isNewArrival: true
};

export default function AdminProductFormModal({ isOpen, onClose, product, categories, onSuccess }) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isUploading, setIsUploading] = useState(false);

    const [formData, setFormData] = useState(() => {
        if (product) {
            return {
                ...product,
                category: product.category?._id || product.category || '',
            };
        }
        return INITIAL_STATE;
    });

    // 3. Xử lý tải ảnh lên (Giới hạn 5 ảnh)
    const handleImageUpload = async (e) => {
        const files = Array.from(e.target.files);
        if (formData.images.length + files.length > 5) {
            return toast.error('Hệ thống chỉ cho phép tối đa 5 hình ảnh');
        }

        const uploadData = new FormData();
        files.forEach(file => uploadData.append('images', file));

        try {
            setIsUploading(true);
            const { data } = await api.post('/uploads', uploadData);
            setFormData(prev => ({ ...prev, images: [...prev.images, ...data.data] }));
            toast.success('Đã tải ảnh lên thành công');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Lỗi khi tải ảnh');
        } finally {
            setIsUploading(false);
            e.target.value = ''; // Reset input file
        }
    };

    // 4. Lưu dữ liệu (Thêm mới hoặc Cập nhật)
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (formData.images.length === 0) return toast.error('Vui lòng tải lên ít nhất 1 hình ảnh');

        setIsSubmitting(true);
        try {
            if (product) {
                await api.put(`/products/${product._id}`, formData);
                toast.success('Cập nhật sản phẩm thành công');
            } else {
                await api.post('/products', formData);
                toast.success('Thêm sản phẩm mới thành công');
            }
            onSuccess();
            onClose();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Không thể lưu sản phẩm');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={product ? "Chỉnh sửa sản phẩm" : "Thêm sản phẩm mới"}
        >
            <form onSubmit={handleSubmit} className="space-y-5">
                {/* Section: Thông tin cơ bản */}
                <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2 sm:col-span-1">
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 block">Tên sản phẩm</label>
                        <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none transition-all" placeholder="Ví dụ: Áo thun Polo" />
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 block">Thương hiệu</label>
                        <input required type="text" value={formData.brand} onChange={e => setFormData({...formData, brand: e.target.value})} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none transition-all" placeholder="Ví dụ: Nexus" />
                    </div>
                </div>

                {/* Section: Giá & Kho */}
                <div className="grid grid-cols-3 gap-4">
                    <div className="col-span-3 sm:col-span-1">
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 block">Giá bán (đ)</label>
                        <input required type="number" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-green-500 outline-none" />
                    </div>
                    <div className="col-span-3 sm:col-span-1">
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 block">Khuyến mãi (đ)</label>
                        <input type="number" value={formData.discountPrice} onChange={e => setFormData({...formData, discountPrice: e.target.value})} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-green-500 outline-none" />
                    </div>
                    <div className="col-span-3 sm:col-span-1">
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 block">Số lượng tồn</label>
                        <input required type="number" value={formData.countInStock} onChange={e => setFormData({...formData, countInStock: e.target.value})} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-green-500 outline-none" />
                    </div>
                </div>

                {/* Section: Phân loại */}
                <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 block">Danh mục sản phẩm</label>
                    <select required value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:border-green-500 outline-none cursor-pointer">
                        <option value="">-- Chọn danh mục --</option>
                        {categories.map(cat => (
                            <option key={cat._id} value={cat._id}>{cat.name}</option>
                        ))}
                    </select>
                </div>

                {/* Section: Hình ảnh (UI Tối giản) */}
                <div className="p-4 bg-gray-50/50 rounded-xl border border-gray-100">
                    <div className="flex justify-between items-center mb-3">
                        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Hình ảnh ({formData.images.length}/5)</span>
                        <label className={`cursor-pointer text-xs font-bold text-green-600 hover:text-green-700 flex items-center gap-1.5 ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}>
                            <UploadCloud size={16} />
                            {isUploading ? 'Đang tải...' : 'Tải ảnh lên'}
                            <input type="file" multiple accept="image/*" hidden onChange={handleImageUpload} disabled={isUploading || formData.images.length >= 5} />
                        </label>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {formData.images.map((img, idx) => (
                            <div key={idx} className="relative w-16 h-16 rounded-lg border border-gray-200 overflow-hidden group bg-white shadow-sm">
                                <img src={img.url} className="w-full h-full object-cover" alt="Preview" />
                                <button
                                    type="button"
                                    onClick={() => setFormData(prev => ({...prev, images: prev.images.filter((_, i) => i !== idx)}))}
                                    className="absolute inset-0 bg-red-500/80 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all duration-200"
                                >
                                    <Trash2 size={14} />
                                </button>
                                {idx === 0 && (
                                    <div className="absolute top-0 left-0 bg-green-500 text-white text-[8px] px-1 rounded-br font-bold">BÌA</div>
                                )}
                            </div>
                        ))}
                        {formData.images.length === 0 && (
                            <div className="w-full py-4 text-center text-xs text-gray-400 border-2 border-dashed border-gray-200 rounded-lg">
                                Chưa có hình ảnh nào
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                    <Button variant="outline" onClick={onClose} type="button">Hủy bỏ</Button>
                    <Button type="submit" isLoading={isSubmitting} disabled={isUploading}>
                        {product ? 'Lưu cập nhật' : 'Tạo sản phẩm'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}