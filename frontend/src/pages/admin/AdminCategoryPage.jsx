import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, ChevronDown, Search, Plus, Edit, Trash2, FolderTree, CornerDownRight, Tag, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../utils/api.js'; // Đã quay lại dùng api gốc
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';

export default function AdminCategoryPage() {
    const [categories, setCategories] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [refreshTrigger, setRefreshTrigger] = useState(0);
    const [expandedRoots, setExpandedRoots] = useState({});

    // MODAL STATES
    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false); // State cho View
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState({ name: '', description: '', parent: '' });

    // --- FETCH DATA ---
    useEffect(() => {
        const loadData = async () => {
            try {
                const { data } = await api.get('/categories');
                setCategories(data.data || []);
            } catch (error) {
                toast.error(error.response?.data?.message || 'Lỗi tải danh mục');
            } finally {
                setIsLoading(false);
            }
        };
        loadData();
    }, [refreshTrigger]);

    // --- LOGIC: TÌM KIẾM DẠNG PHẲNG (FLAT) ---
    const searchResults = useMemo(() => {
        if (!searchTerm) return null;
        const lower = searchTerm.toLowerCase();
        return categories.filter(cat => cat.name.toLowerCase().includes(lower));
    }, [categories, searchTerm]);

    // --- LOGIC: CÂY DANH MỤC (Khi không tìm kiếm) ---
    const rootCategories = useMemo(() => categories.filter(c => !c.parent), [categories]);
    const getChildCategories = (parentId) => categories.filter(c => c.parent?._id === parentId || c.parent === parentId);

    const toggleRoot = (id) => setExpandedRoots(prev => ({ ...prev, [id]: !prev[id] }));

    // --- API ACTIONS (Sử dụng trực tiếp Axios instance) ---
    const handleSubmitForm = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const payload = { ...formData, parent: formData.parent || null };
            if (selectedCategory) {
                await api.put(`/categories/${selectedCategory._id}`, payload);
                toast.success('Cập nhật thành công');
            } else {
                await api.post('/categories', payload);
                toast.success('Tạo mới thành công');
            }
            setRefreshTrigger(prev => prev + 1);
            setIsFormModalOpen(false);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Lỗi khi lưu danh mục');
        } finally {
            setIsSubmitting(false);
        }
    };

    const confirmDelete = async () => {
        try {
            await api.delete(`/categories/${selectedCategory._id}`);
            toast.success('Xóa danh mục thành công');
            setRefreshTrigger(prev => prev + 1);
            setIsDeleteModalOpen(false);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Lỗi xóa danh mục');
        }
    };

    // --- CÁC HÀM MỞ MODAL ---
    const openFormModal = (category = null, defaultParentId = '') => {
        setSelectedCategory(category);
        if (category) {
            setFormData({
                name: category.name,
                description: category.description || '',
                parent: category.parent?._id || category.parent || ''
            });
        } else {
            setFormData({ name: '', description: '', parent: defaultParentId });
        }
        setIsFormModalOpen(true);
    };

    const openViewModal = (category) => {
        setSelectedCategory(category);
        setIsViewModalOpen(true);
    };

    // --- UI: NÚT THAO TÁC CHUNG ---
    const ActionButtons = ({ category, showAddChild = false }) => (
        <div className="flex items-center gap-1 sm:gap-2 pl-2" onClick={(e) => e.stopPropagation()}>
            {showAddChild && (
                <button title="Thêm mục con" onClick={() => openFormModal(null, category._id)} className="hidden sm:flex p-1.5 text-emerald-600 hover:bg-emerald-100 rounded">
                    <Plus size={16} />
                </button>
            )}
            <button title="Xem chi tiết" onClick={() => openViewModal(category)} className="p-1.5 text-blue-600 hover:bg-blue-100 rounded transition-colors">
                <Eye size={16} />
            </button>
            <button title="Sửa" onClick={() => openFormModal(category)} className="p-1.5 text-amber-600 hover:bg-amber-100 rounded transition-colors">
                <Edit size={16} />
            </button>
            <button title="Xóa" onClick={() => { setSelectedCategory(category); setIsDeleteModalOpen(true); }} className="p-1.5 text-red-600 hover:bg-red-100 rounded transition-colors">
                <Trash2 size={16} />
            </button>
        </div>
    );

    return (
        <div className="flex flex-col gap-6 w-full max-w-5xl mx-auto">
            {/* TRÊN: HEADER */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <nav className="flex text-sm text-gray-500 font-medium mb-1">
                        <Link to="/admin" className="hover:text-primary-600 transition-colors">Admin</Link>
                        <ChevronRight size={16} className="mx-1 text-gray-400" />
                        <span className="text-gray-800">Danh mục</span>
                    </nav>
                    <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                        <FolderTree className="text-primary-600" /> Sơ đồ Danh mục
                    </h1>
                </div>
                <Button onClick={() => openFormModal()} className="w-full sm:w-auto">
                    <Plus size={18} /> Thêm Danh mục
                </Button>
            </div>

            {/* GIỮA: TOOLBAR TÌM KIẾM */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col sm:flex-row items-center gap-4">
                <div className="relative w-full sm:max-w-md">
                    <input
                        type="text" placeholder="Tìm kiếm danh mục..." value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                    />
                    <Search size={18} className="absolute left-3 top-2.5 text-gray-400" />
                </div>
                <div className="hidden sm:flex items-center gap-2 text-sm text-gray-500 bg-gray-50 px-3 py-2 rounded-lg border border-gray-100">
                    <Tag size={16} /> Tổng: <span className="font-bold text-primary-600">{categories.length}</span> danh mục
                </div>
            </div>

            {/* DƯỚI: VÙNG DỮ LIỆU */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-2 sm:p-4 min-h-[400px]">
                {isLoading ? (
                    <div className="flex flex-col items-center justify-center py-20 space-y-4">
                        <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
                        <p className="text-gray-500 text-sm">Đang tải dữ liệu...</p>
                    </div>
                ) : searchResults ? (
                    /* KẾT QUẢ TÌM KIẾM DẠNG PHẲNG */
                    searchResults.length === 0 ? (
                        <div className="text-center py-10 text-gray-500">Không tìm thấy "{searchTerm}"</div>
                    ) : (
                        <div className="flex flex-col gap-2">
                            <p className="text-sm text-gray-500 mb-2 px-2">Kết quả tìm kiếm cho: <strong>"{searchTerm}"</strong></p>
                            {searchResults.map(cat => (
                                <div key={cat._id} className="flex items-center justify-between p-3 bg-gray-50 border border-gray-100 rounded-lg">
                                    <div className="flex flex-col">
                                        <span className="font-bold text-gray-800">{cat.name}</span>
                                        <span className="text-xs text-gray-500 flex items-center gap-1">
                                            {cat.parent ? `Thuộc: ${categories.find(c => c._id === (cat.parent?._id || cat.parent))?.name || 'Danh mục gốc'}` : 'Cấp: Danh mục gốc'}
                                        </span>
                                    </div>
                                    <ActionButtons category={cat} showAddChild={!cat.parent} />
                                </div>
                            ))}
                        </div>
                    )
                ) : rootCategories.length === 0 ? (
                    /* TRỐNG DỮ LIỆU */
                    <div className="text-center py-20 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
                        <FolderTree size={40} className="mx-auto text-gray-300 mb-3" />
                        <p className="text-gray-500">Chưa có danh mục nào. Hãy tạo danh mục đầu tiên!</p>
                    </div>
                ) : (
                    /* CÂY DANH MỤC ACCORDION */
                    <div className="flex flex-col gap-3">
                        {rootCategories.map(rootCat => {
                            const children = getChildCategories(rootCat._id);
                            const isExpanded = expandedRoots[rootCat._id];

                            return (
                                <div key={rootCat._id} className="border border-gray-200 rounded-lg overflow-hidden transition-all duration-200">
                                    <div
                                        className="flex items-center justify-between p-3 sm:p-4 bg-gray-50 hover:bg-primary-50/50 cursor-pointer"
                                        onClick={() => toggleRoot(rootCat._id)}
                                    >
                                        <div className="flex items-center gap-2 sm:gap-3 flex-1">
                                            <button className="p-1 text-gray-500 hover:text-primary-600 rounded-md">
                                                {isExpanded ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                                            </button>
                                            <span className="font-bold text-gray-800">{rootCat.name}</span>
                                            {children.length > 0 && (
                                                <span className="bg-primary-100 text-primary-700 text-[10px] sm:text-xs font-bold px-2 py-0.5 rounded-full">
                                                    {children.length} con
                                                </span>
                                            )}
                                        </div>
                                        <ActionButtons category={rootCat} showAddChild={true} />
                                    </div>

                                    {isExpanded && children.length > 0 && (
                                        <div className="p-2 sm:p-3 bg-white flex flex-col gap-2 border-t border-gray-100">
                                            {children.map(child => (
                                                <div key={child._id} className="flex items-center justify-between p-2 sm:p-3 ml-4 sm:ml-8 bg-white border border-gray-100 rounded-lg hover:shadow-sm group">
                                                    <div className="flex items-center gap-2 flex-1">
                                                        <CornerDownRight size={18} className="text-gray-300" />
                                                        <span className="text-gray-700">{child.name}</span>
                                                    </div>
                                                    <div className="opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <ActionButtons category={child} />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* MODAL 1: XEM CHI TIẾT */}
            <Modal isOpen={isViewModalOpen} onClose={() => setIsViewModalOpen(false)} title="Chi tiết Danh mục">
                {selectedCategory && (
                    <div className="space-y-4 text-sm text-gray-700">
                        <div className="flex flex-col gap-1 border-b border-gray-100 pb-3">
                            <span className="text-gray-500 font-medium">Tên danh mục</span>
                            <span className="font-bold text-lg text-gray-900">{selectedCategory.name}</span>
                        </div>
                        <div className="flex flex-col gap-1 border-b border-gray-100 pb-3">
                            <span className="text-gray-500 font-medium">Cấp độ</span>
                            <span>{selectedCategory.parent ? `Nằm trong: ${categories.find(c => c._id === (selectedCategory.parent?._id || selectedCategory.parent))?.name}` : 'Danh mục gốc (Root)'}</span>
                        </div>
                        <div className="flex flex-col gap-1 border-b border-gray-100 pb-3">
                            <span className="text-gray-500 font-medium">Đường dẫn tĩnh (Slug)</span>
                            <span className="text-primary-600 bg-primary-50 px-2 py-1 rounded w-fit">{selectedCategory.slug || 'Chưa cập nhật'}</span>
                        </div>
                        <div className="flex flex-col gap-1 pb-3">
                            <span className="text-gray-500 font-medium">Mô tả</span>
                            <p className="bg-gray-50 p-3 rounded-lg border border-gray-100 text-gray-600 min-h-[60px]">
                                {selectedCategory.description || 'Không có mô tả.'}
                            </p>
                        </div>
                    </div>
                )}
                <div className="flex justify-end mt-4 pt-4 border-t border-gray-100">
                    <Button variant="ghost" onClick={() => setIsViewModalOpen(false)}>Đóng</Button>
                </div>
            </Modal>

            {/* MODAL 2: THÊM / SỬA */}
            <Modal isOpen={isFormModalOpen} onClose={() => setIsFormModalOpen(false)} title={selectedCategory ? "Cập nhật Danh mục" : "Tạo Danh mục mới"}>
                <form onSubmit={handleSubmitForm} className="space-y-4" id="categoryForm">
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Tên danh mục <span className="text-red-500">*</span></label>
                        <input
                            required type="text" value={formData.name}
                            onChange={(e) => setFormData({...formData, name: e.target.value})}
                            className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Cấp độ danh mục</label>
                        <select
                            value={formData.parent}
                            onChange={(e) => setFormData({...formData, parent: e.target.value})}
                            className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none bg-white"
                        >
                            <option value="">-- Thuộc cấp Gốc (Root) --</option>
                            {categories.filter(c => !c.parent && (!selectedCategory || c._id !== selectedCategory._id)).map(cat => (
                                <option key={cat._id} value={cat._id}>Thư mục cha: {cat.name}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Mô tả</label>
                        <textarea
                            rows="3" value={formData.description}
                            onChange={(e) => setFormData({...formData, description: e.target.value})}
                            className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                        ></textarea>
                    </div>
                </form>
                <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-100">
                    <Button variant="ghost" onClick={() => setIsFormModalOpen(false)}>Hủy</Button>
                    <Button type="submit" form="categoryForm" isLoading={isSubmitting}>Lưu thay đổi</Button>
                </div>
            </Modal>

            {/* MODAL 3: XÓA */}
            <Modal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} title="Xác nhận xóa">
                <div className="text-gray-700">
                    Bạn có chắc chắn muốn xóa danh mục <span className="font-bold text-gray-900">"{selectedCategory?.name}"</span>?
                </div>
                <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-100">
                    <Button variant="ghost" onClick={() => setIsDeleteModalOpen(false)}>Hủy</Button>
                    <Button variant="danger" onClick={confirmDelete}>Xóa vĩnh viễn</Button>
                </div>
            </Modal>
        </div>
    );
}