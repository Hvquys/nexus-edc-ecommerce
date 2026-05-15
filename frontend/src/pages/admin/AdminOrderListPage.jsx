import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Search, ShoppingCart, Clock, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../utils/api';
import Table from '../../components/common/Table';
import Button from '../../components/common/Button';

export default function AdminOrderListPage() {
    // 1. DATA STATES
    const [orders, setOrders] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    // 2. FILTER & SORT STATES
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 8;

    // 3. TRIGGER STATE (Bí quyết vượt ESLint hoàn hảo)
    const [refreshTrigger, setRefreshTrigger] = useState(0);

    // --- FETCH DATA ---
    useEffect(() => {
        let isMounted = true;

        const loadData = async () => {
            try {
                // Không gọi setIsLoading(true) ở đây để tránh lỗi đồng bộ của ESLint
                const { data } = await api.get('/orders');
                if (isMounted) setOrders(data.data);
            } catch (error) {
                if (isMounted) toast.error('Lỗi tải danh sách đơn hàng', error);
            } finally {
                if (isMounted) setIsLoading(false);
            }
        };

        loadData();

        return () => { isMounted = false; };
    }, [refreshTrigger]);

    // --- LOGIC: TÌM KIẾM & LỌC (REALTIME) ---
    const processedOrders = useMemo(() => {
        let result = [...orders];

        // Lọc theo Mã đơn hoặc Tên khách hàng
        if (searchTerm) {
            const lowercased = searchTerm.toLowerCase();
            result = result.filter(o =>
                o._id.toLowerCase().includes(lowercased) ||
                o.shippingAddress.receiverName.toLowerCase().includes(lowercased)
            );
        }

        // Lọc theo trạng thái
        if (statusFilter !== 'all') {
            result = result.filter(o => o.status === statusFilter);
        }

        return result;
    }, [orders, searchTerm, statusFilter]);

    // --- LOGIC: PHÂN TRANG ---
    const totalPages = Math.ceil(processedOrders.length / itemsPerPage);
    const paginatedOrders = processedOrders.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    // --- API ACTIONS ---
    const handleStatusChange = async (orderId, newStatus) => {
        try {
            // Không set loading toàn trang để tránh giật UI, chỉ gọi API
            await api.put(`/orders/${orderId}/status`, { status: newStatus });
            toast.success('Đã cập nhật trạng thái');
            setRefreshTrigger(prev => prev + 1); // Kích hoạt tải lại ngầm
        } catch (error) {
            toast.error(error.response?.data?.message || 'Cập nhật thất bại');
        }
    };

    const formatPrice = (price) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

    // --- CẤU HÌNH CỘT CHO BẢNG ---
    const columns = [
        {
            key: 'id',
            label: 'Mã Đơn',
            render: (row) => <span className="font-bold text-gray-700">#{row._id.slice(-6).toUpperCase()}</span>
        },
        {
            key: 'customer',
            label: 'Khách hàng',
            render: (row) => row.shippingAddress.receiverName
        },
        {
            key: 'date',
            label: 'Ngày đặt',
            render: (row) => new Date(row.createdAt).toLocaleDateString('vi-VN')
        },
        {
            key: 'total',
            label: 'Tổng tiền',
            render: (row) => <span className="text-primary-600 font-bold">{formatPrice(row.totalPrice)}</span>
        },
        {
            key: 'payment',
            label: 'Thanh toán',
            render: (row) => (
                <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${row.isPaid ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                    {row.isPaid ? 'ĐÃ TRẢ' : 'CHƯA TRẢ'}
                </span>
            )
        },
        {
            key: 'status',
            label: 'Trạng thái',
            render: (row) => (
                <select
                    value={row.status}
                    onChange={(e) => handleStatusChange(row._id, e.target.value)}
                    className="text-xs border border-gray-200 rounded p-1.5 bg-white outline-none focus:ring-1 focus:ring-primary-500 cursor-pointer"
                >
                    <option value="Pending">Chờ xử lý</option>
                    <option value="Processing">Đang đóng gói</option>
                    <option value="Shipped">Đang giao hàng</option>
                    <option value="Delivered">Đã giao</option>
                    <option value="Cancelled">Đã hủy</option>
                </select>
            )
        },
        {
            key: 'actions',
            label: 'Thao tác',
            render: (row) => (
                <div className="flex gap-2">
                    <Link to={`/order/${row._id}`} className="p-1.5 bg-gray-100 text-gray-600 rounded-md hover:bg-primary-100 hover:text-primary-600 transition-colors" title="Xem chi tiết">
                        <Eye size={16} />
                    </Link>
                </div>
            )
        }
    ];

    return (
        <div className="p-4 md:p-6 space-y-6">

            {/* BREADCRUMBS */}
            <nav className="flex text-sm text-gray-500 font-medium">
                <Link to="/admin" className="hover:text-primary-600 transition-colors">Quản trị</Link>
                <ChevronRight size={18} className="mx-2 text-gray-400" />
                <span className="text-gray-800">Quản lý Đơn hàng</span>
            </nav>

            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h1 className="text-2xl font-bold text-gray-800">Danh sách Đơn hàng</h1>
            </div>

            {/* STAT CARDS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 flex items-center gap-4">
                    <div className="p-3 bg-primary-50 text-primary-600 rounded-lg"><ShoppingCart size={24} /></div>
                    <div>
                        <p className="text-sm text-gray-500 font-medium">Tổng số đơn hàng</p>
                        <p className="text-2xl font-bold text-gray-800">{orders.length}</p>
                    </div>
                </div>
                <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 flex items-center gap-4">
                    <div className="p-3 bg-amber-50 text-amber-600 rounded-lg"><Clock size={24} /></div>
                    <div>
                        <p className="text-sm text-gray-500 font-medium">Đang chờ xử lý</p>
                        <p className="text-2xl font-bold text-gray-800">
                            {orders.filter(o => o.status === 'Pending').length}
                        </p>
                    </div>
                </div>
            </div>

            {/* FILTER BAR */}
            <div className="flex flex-col md:flex-row justify-between gap-4 bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                <div className="relative w-full md:w-96">
                    <input
                        type="text" placeholder="Tìm theo Mã đơn, tên khách..." value={searchTerm}
                        onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:outline-none"
                    />
                    <Search size={18} className="absolute left-3 top-2.5 text-gray-400" />
                </div>

                <select
                    value={statusFilter}
                    onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
                    className="w-full md:w-auto px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:outline-none bg-white cursor-pointer"
                >
                    <option value="all">Tất cả trạng thái</option>
                    <option value="Pending">Chờ xử lý</option>
                    <option value="Processing">Đang đóng gói</option>
                    <option value="Shipped">Đang giao hàng</option>
                    <option value="Delivered">Đã giao</option>
                    <option value="Cancelled">Đã hủy</option>
                </select>
            </div>

            {/* BẢNG DỮ LIỆU */}
            <Table columns={columns} data={paginatedOrders} isLoading={isLoading} />

            {/* PHÂN TRANG */}
            {!isLoading && totalPages > 1 && (
                <div className="flex justify-between items-center bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                    <span className="text-sm text-gray-600">
                        Trang {currentPage} / {totalPages}
                    </span>
                    <div className="flex gap-2">
                        <Button variant="outline" disabled={currentPage === 1} onClick={() => setCurrentPage(prev => prev - 1)} className="bg-white border-gray-300">Trước</Button>
                        <Button variant="outline" disabled={currentPage === totalPages} onClick={() => setCurrentPage(prev => prev + 1)} className="bg-white border-gray-300">Sau</Button>
                    </div>
                </div>
            )}

        </div>
    );
}