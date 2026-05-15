import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Search, Users, ShieldAlert } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../utils/api.js';
import Table from '../../components/common/Table';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import { useAuthStore } from '../../store/authStore';

export default function AdminUserListPage() {
    // 1. DATA STATES
    const [users, setUsers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const currentUser = useAuthStore((state) => state.userInfo);

    // 2. MODAL STATES
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [newRole, setNewRole] = useState('');

    // 3. FILTER & SORT & PAGINATION STATES
    const [searchTerm, setSearchTerm] = useState('');
    const [sortBy, setSortBy] = useState('newest'); // 'newest', 'oldest', 'name_asc', 'name_desc'
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    // --- FETCH DATA ---
    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const { data } = await api.get('/users');
                setUsers(data.data);
            } catch (error) {
                toast.error(error.response?.data?.message || 'Lỗi khi tải danh sách');
            } finally {
                setIsLoading(false);
            }
        };
        fetchUsers().catch((error) => console.error("Lỗi fetchUsers:", error));
    }, []);

    // --- LOGIC: TÌM KIẾM & SẮP XẾP (Chạy mỗi khi users, searchTerm, hoặc sortBy đổi) ---
    const processedUsers = useMemo(() => {
        let result = [...users];

        // 1. Tìm kiếm (Search)
        if (searchTerm) {
            const lowercasedSearch = searchTerm.toLowerCase();
            result = result.filter(user =>
                user.name.toLowerCase().includes(lowercasedSearch) ||
                user.email.toLowerCase().includes(lowercasedSearch)
            );
        }

        // 2. Sắp xếp (Sort)
        result.sort((a, b) => {
            if (sortBy === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
            if (sortBy === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
            if (sortBy === 'name_asc') return a.name.localeCompare(b.name);
            if (sortBy === 'name_desc') return b.name.localeCompare(a.name);
            return 0;
        });

        return result;
    }, [users, searchTerm, sortBy]);

    // --- LOGIC: PHÂN TRANG ---
    const totalPages = Math.ceil(processedUsers.length / itemsPerPage);
    const paginatedUsers = processedUsers.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    // --- API ACTIONS ---
    const confirmChangeRole = async () => {
        try {
            const { data } = await api.put(`/users/${selectedUser._id}`, { role: newRole });
            toast.success('Cập nhật quyền thành công');
            setUsers(users.map(u => u._id === selectedUser._id ? { ...u, role: data.data.role } : u));
            setIsRoleModalOpen(false);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Lỗi cập nhật quyền');
        }
    };

    const confirmDelete = async () => {
        try {
            await api.delete(`/users/${selectedUser._id}`);
            toast.success('Xóa người dùng thành công');
            setUsers(users.filter(u => u._id !== selectedUser._id));
            setIsDeleteModalOpen(false);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Lỗi xóa người dùng');
        }
    };

    // --- TABLE COLUMNS ---
    const columns = [
        { key: 'name', label: 'Họ và Tên' },
        { key: 'email', label: 'Email' },
        {
            key: 'role',
            label: 'Vai trò',
            render: (row) => {
                if (row.role === 'SUPER_ADMIN') return <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium border border-purple-200">Super Admin</span>;
                if (row.role === 'ADMIN') return <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium border border-blue-200">Admin</span>;
                return <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-medium border border-gray-200">Khách hàng</span>;
            }
        },
        {
            key: 'createdAt',
            label: 'Ngày tham gia',
            render: (row) => <span className="text-sm text-gray-500">{new Date(row.createdAt).toLocaleDateString('vi-VN')}</span>
        },
        {
            key: 'actions',
            label: 'Thao tác',
            render: (row) => {
                const isSelf = currentUser?._id === row._id;
                const isSuperAdmin = currentUser?.role === 'SUPER_ADMIN';

                return (
                    <div className="flex gap-2">
                        <Button className="px-3 py-1 text-xs font-normal bg-gray-500 hover:bg-gray-600 text-white" onClick={() => { setSelectedUser(row); setIsDetailModalOpen(true); }}>Xem</Button>
                        {!isSelf && (
                            <>
                                {isSuperAdmin && (
                                    <Button className="px-3 py-1 text-xs font-normal bg-amber-500 hover:bg-amber-600 text-white" onClick={() => { setSelectedUser(row); setNewRole(row.role === 'SUPER_ADMIN' ? 'ADMIN' : row.role); setIsRoleModalOpen(true); }}>
                                        Phân quyền
                                    </Button>
                                )}
                                <Button className="px-3 py-1 text-xs font-normal bg-red-500 hover:bg-red-600 text-white" onClick={() => { setSelectedUser(row); setIsDeleteModalOpen(true); }}>Xóa</Button>
                            </>
                        )}
                    </div>
                );
            }
        }
    ];

    return (
        <div className="p-4 md:p-6 space-y-6">

            {/* 1. BREADCRUMBS */}
            <nav className="flex text-sm text-gray-500 font-medium">
                <Link to="/admin" className="hover:text-primary-600 transition-colors">Quản trị</Link>
                <ChevronRight size={18} className="mx-2 text-gray-400" />
                <span className="text-gray-800">Quản lý Người dùng</span>
            </nav>

            <div className="flex justify-between items-end">
                <h1 className="text-2xl font-bold text-gray-800">Danh sách Tài khoản</h1>
            </div>

            {/* 2. THỐNG KÊ NHANH (Mini Stats) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 flex items-center gap-4">
                    <div className="p-3 bg-blue-50 text-blue-600 rounded-lg"><Users size={24} /></div>
                    <div>
                        <p className="text-sm text-gray-500 font-medium">Tổng người dùng</p>
                        <p className="text-2xl font-bold text-gray-800">{users.length}</p>
                    </div>
                </div>
                <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 flex items-center gap-4">
                    <div className="p-3 bg-amber-50 text-amber-600 rounded-lg"><ShieldAlert size={24} /></div>
                    <div>
                        <p className="text-sm text-gray-500 font-medium">Quản trị viên (Admin)</p>
                        <p className="text-2xl font-bold text-gray-800">
                            {users.filter(u => u.role === 'ADMIN' || u.role === 'SUPER_ADMIN').length}
                        </p>
                    </div>
                </div>
            </div>

            {/* 3. THANH CÔNG CỤ (Toolbar: Search & Sort) */}
            <div className="flex flex-col md:flex-row justify-between gap-4 bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                {/* Search */}
                <div className="relative w-full md:w-96">
                    <input
                        type="text"
                        placeholder="Tìm theo tên hoặc email..."
                        value={searchTerm}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            setCurrentPage(1);
                        }}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:outline-none"
                    />
                    <Search size={18} className="absolute left-3 top-2.5 text-gray-400" />
                </div>

                {/* Sort */}
                <select
                    value={sortBy}
                    onChange={(e) => {
                        setSortBy(e.target.value);
                        setCurrentPage(1);
                    }}
                    className="w-full md:w-auto px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:outline-none bg-white"
                >
                    <option value="newest">Mới nhất</option>
                    <option value="oldest">Cũ nhất</option>
                    <option value="name_asc">Tên A - Z</option>
                    <option value="name_desc">Tên Z - A</option>
                </select>
            </div>

            {/* 4. BẢNG DỮ LIỆU */}
            <Table columns={columns} data={paginatedUsers} isLoading={isLoading} />

            {/* 5. PHÂN TRANG (Pagination) */}
            {!isLoading && totalPages > 1 && (
                <div className="flex justify-between items-center bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                    <span className="text-sm text-gray-600">
                        Hiển thị {(currentPage - 1) * itemsPerPage + 1} đến {Math.min(currentPage * itemsPerPage, processedUsers.length)} trong số {processedUsers.length} kết quả
                    </span>
                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            disabled={currentPage === 1}
                            onClick={() => setCurrentPage(prev => prev - 1)}
                            className="bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
                        >
                            Trang trước
                        </Button>
                        <Button
                            variant="outline"
                            disabled={currentPage === totalPages}
                            onClick={() => setCurrentPage(prev => prev + 1)}
                            className="bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
                        >
                            Trang sau
                        </Button>
                    </div>
                </div>
            )}

            {/* MODAL XEM CHI TIẾT & HÀNH ĐỘNG NHANH */}
            <Modal
                isOpen={isDetailModalOpen}
                onClose={() => setIsDetailModalOpen(false)}
                title="Thông tin chi tiết"
                footer={
                    <div className="flex w-full justify-between items-center">
                        <div className="flex gap-2">
                            {/* Nút Xóa nhanh ngay trong Modal */}
                            {currentUser?.role === 'SUPER_ADMIN' && selectedUser?._id !== currentUser?._id && (
                                <Button
                                    className="bg-red-50 text-red-600 hover:bg-red-100 px-4 py-2 border border-red-200"
                                    onClick={() => { setIsDetailModalOpen(false); setIsDeleteModalOpen(true); }}
                                >
                                    Xóa tài khoản
                                </Button>
                            )}
                        </div>
                        <Button
                            variant="outline"
                            onClick={() => setIsDetailModalOpen(false)}
                            className="bg-white border-gray-300 text-gray-600"
                        >
                            Đóng
                        </Button>
                    </div>
                }
            >
                {selectedUser && (
                    <div className="space-y-6">
                        {/* Phần đầu: Avatar giả lập & Tên */}
                        <div className="flex items-center gap-4 p-4 bg-primary-50/50 rounded-xl">
                            <div className="w-14 h-14 bg-primary-500 rounded-full flex items-center justify-center text-white text-xl font-bold">
                                {selectedUser.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <h4 className="text-lg font-bold text-gray-900">{selectedUser.name}</h4>
                                <p className="text-sm text-gray-500">{selectedUser.email}</p>
                            </div>
                        </div>

                        {/* Phần nội dung chi tiết */}
                        <div className="grid grid-cols-1 gap-y-4">
                            <div className="flex justify-between border-b border-gray-50 pb-2">
                                <span className="text-gray-500 text-xs uppercase font-semibold">Vai trò hiện tại</span>
                                <span className="font-bold text-primary-600 uppercase text-xs">{selectedUser.role}</span>
                            </div>
                            <div className="flex justify-between border-b border-gray-50 pb-2">
                                <span className="text-gray-500 text-xs uppercase font-semibold">Ngày gia nhập</span>
                                <span className="text-gray-800 text-sm">{new Date(selectedUser.createdAt).toLocaleString('vi-VN')}</span>
                            </div>
                        </div>

                        {/* Nút chỉnh sửa quyền nằm ngay trong nội dung */}
                        {currentUser?.role === 'SUPER_ADMIN' && selectedUser?._id !== currentUser?._id && (
                            <div className="pt-4">
                                <Button
                                    className="w-full bg-amber-500 hover:bg-amber-600 text-white shadow-md shadow-amber-100 py-3"
                                    onClick={() => {
                                        setIsDetailModalOpen(false);
                                        setNewRole(selectedUser.role);
                                        setIsRoleModalOpen(true);
                                    }}
                                >
                                    Thay đổi quyền truy cập
                                </Button>
                                <p className="text-[10px] text-gray-400 text-center mt-2 italic">* Bạn có thể nâng cấp hoặc hạ cấp quyền của người dùng này.</p>
                            </div>
                        )}
                    </div>
                )}
            </Modal>

            {/* Modal Phân quyền - CHỈ 2 LỰA CHỌN */}
            <Modal
                isOpen={isRoleModalOpen}
                onClose={() => setIsRoleModalOpen(false)}
                title="Thay đổi quyền truy cập"
                footer={<Button onClick={confirmChangeRole} className="bg-primary-500 hover:bg-primary-600 text-white px-6">Lưu thay đổi</Button>}
            >
                <div className="space-y-4">
                    <p>Thay đổi vai trò cho: <span className="font-bold text-primary-600">{selectedUser?.name}</span></p>
                    <select
                        value={newRole}
                        onChange={(e) => setNewRole(e.target.value)}
                        className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-primary-500"
                    >
                        <option value="USER">Khách hàng (USER)</option>
                        <option value="ADMIN">Quản trị viên (ADMIN)</option>
                    </select>
                    <p className="text-[10px] text-amber-600 italic">* Quyền Super Admin không thể gán qua giao diện.</p>
                </div>
            </Modal>

            {/* Modal Xóa */}
            <Modal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} title="Xác nhận xóa" footer={<Button onClick={confirmDelete} className="bg-red-500 hover:bg-red-600 text-white px-6">Xóa ngay</Button>}>
                Hành động này sẽ xóa vĩnh viễn tài khoản <span className="font-bold">{selectedUser?.email}</span>. Bạn có chắc chắn không?
            </Modal>
        </div>
    );
}