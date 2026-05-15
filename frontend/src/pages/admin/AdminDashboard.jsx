import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, ShoppingCart, DollarSign, Package, ChevronRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
    const [orders, setOrders] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        let isMounted = true;
        const fetchDashboardData = async () => {
            try {
                // Tận dụng API lấy tất cả đơn hàng đã có
                const { data } = await api.get('/orders');
                if (isMounted) setOrders(data.data);
            } catch (error) {
                if (isMounted) toast.error('Lỗi tải dữ liệu thống kê', error);
            } finally {
                if (isMounted) setIsLoading(false);
            }
        };
        fetchDashboardData();
        return () => { isMounted = false; };
    }, []);

    // --- LOGIC THỐNG KÊ (Data Aggregation) ---
    const stats = useMemo(() => {
        if (!orders.length) return { totalRevenue: 0, totalOrders: 0, paidOrders: 0, pendingOrders: 0, chartData: [] };

        let totalRevenue = 0;
        let paidOrders = 0;
        let pendingOrders = 0;
        const dailyRevenue = {};

        orders.forEach(order => {
            // 1. Đếm trạng thái
            if (order.isPaid) {
                totalRevenue += order.totalPrice;
                paidOrders++;
            }
            if (order.status === 'Pending') pendingOrders++;

            // 2. Nhóm doanh thu theo ngày (Cho biểu đồ)
            if (order.isPaid) {
                const date = new Date(order.createdAt).toLocaleDateString('vi-VN', { month: 'numeric', day: 'numeric' });
                if (!dailyRevenue[date]) dailyRevenue[date] = 0;
                dailyRevenue[date] += order.totalPrice;
            }
        });

        // 3. Chuyển object ngày tháng thành array cho Recharts
        const chartData = Object.keys(dailyRevenue).map(date => ({
            name: date,
            'Doanh thu': dailyRevenue[date]
        })).slice(-7); // Chỉ lấy 7 ngày gần nhất có doanh thu

        return { totalRevenue, totalOrders: orders.length, paidOrders, pendingOrders, chartData };
    }, [orders]);

    const formatPrice = (price) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

    if (isLoading) return <div className="p-10 flex justify-center"><div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div></div>;

    return (
        <div className="p-4 md:p-6 space-y-6">

            {/* BREADCRUMBS */}
            <nav className="flex text-sm text-gray-500 font-medium">
                <Link to="/admin" className="hover:text-primary-600 transition-colors">Quản trị</Link>
                <ChevronRight size={18} className="mx-2 text-gray-400" />
                <span className="text-gray-800">Tổng quan (Dashboard)</span>
            </nav>

            <h1 className="text-2xl font-bold text-gray-800">Báo cáo Doanh thu</h1>

            {/* KHU VỰC 1: THẺ THỐNG KÊ (STAT CARDS) */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                {/* Card 1: Doanh thu */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 relative overflow-hidden">
                    <div className="absolute -right-4 -top-4 w-24 h-24 bg-green-50 rounded-full opacity-50"></div>
                    <div className="p-4 bg-green-100 text-green-600 rounded-xl relative z-10"><DollarSign size={28} /></div>
                    <div className="relative z-10">
                        <p className="text-sm text-gray-500 font-medium mb-1">Tổng doanh thu (Đã thu)</p>
                        <p className="text-2xl font-black text-gray-800">{formatPrice(stats.totalRevenue)}</p>
                    </div>
                </div>

                {/* Card 2: Tổng đơn */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
                    <div className="p-4 bg-primary-50 text-primary-600 rounded-xl"><ShoppingCart size={28} /></div>
                    <div>
                        <p className="text-sm text-gray-500 font-medium mb-1">Tổng số đơn hàng</p>
                        <p className="text-2xl font-black text-gray-800">{stats.totalOrders} <span className="text-sm font-medium text-gray-400">đơn</span></p>
                    </div>
                </div>

                {/* Card 3: Đơn đã thanh toán */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
                    <div className="p-4 bg-blue-50 text-blue-600 rounded-xl"><TrendingUp size={28} /></div>
                    <div>
                        <p className="text-sm text-gray-500 font-medium mb-1">Đã thanh toán</p>
                        <p className="text-2xl font-black text-gray-800">{stats.paidOrders} <span className="text-sm font-medium text-gray-400">đơn</span></p>
                    </div>
                </div>

                {/* Card 4: Cần xử lý */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
                    <div className="p-4 bg-amber-50 text-amber-600 rounded-xl"><Package size={28} /></div>
                    <div>
                        <p className="text-sm text-gray-500 font-medium mb-1">Đơn đang chờ xử lý</p>
                        <p className="text-2xl font-black text-gray-800">{stats.pendingOrders} <span className="text-sm font-medium text-gray-400">đơn</span></p>
                    </div>
                </div>
            </div>

            {/* KHU VỰC 2: BIỂU ĐỒ & DANH SÁCH GẦN ĐÂY */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

                {/* Biểu đồ doanh thu (Chiếm 2 phần) */}
                <div className="xl:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <h2 className="text-lg font-bold text-gray-800 mb-6">Biểu đồ doanh thu (7 ngày gần nhất)</h2>
                    <div className="h-80 w-full">
                        {stats.chartData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={stats.chartData} margin={{ top: 10, right: 10, left: 20, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} dy={10} />
                                    <YAxis
                                        tickFormatter={(value) => `${value / 1000000}M`}
                                        axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} dx={-10}
                                    />
                                    <Tooltip
                                        formatter={(value) => formatPrice(value)}
                                        cursor={{ fill: '#f3f4f6' }}
                                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                    />
                                    <Bar dataKey="Doanh thu" fill="#10b981" radius={[6, 6, 0, 0]} barSize={40} />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-400">Chưa có dữ liệu doanh thu</div>
                        )}
                    </div>
                </div>

                {/* Danh sách đơn mới nhất (Chiếm 1 phần) */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-lg font-bold text-gray-800">Đơn hàng mới nhất</h2>
                        <Link to="/admin/orders" className="text-sm font-medium text-primary-600 hover:underline">Xem tất cả</Link>
                    </div>

                    <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-4">
                        {orders.slice(0, 6).map(order => (
                            <div key={order._id} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-xl transition-colors border border-transparent hover:border-gray-100">
                                <div>
                                    <p className="font-bold text-sm text-gray-800">#{order._id.slice(-6).toUpperCase()}</p>
                                    <p className="text-xs text-gray-500 mt-0.5">{order.shippingAddress.receiverName}</p>
                                </div>
                                <div className="text-right">
                                    <p className="font-bold text-sm text-primary-600">{formatPrice(order.totalPrice)}</p>
                                    <span className={`inline-block mt-1 text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                                        order.status === 'Delivered' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                                    }`}>
                                        {order.status}
                                    </span>
                                </div>
                            </div>
                        ))}
                        {orders.length === 0 && <p className="text-center text-gray-400 mt-10">Chưa có đơn hàng nào.</p>}
                    </div>
                </div>

            </div>
        </div>
    );
}