import { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import AdminSidebar from '../components/layout/AdminSidebar.jsx';
import AdminHeader from '../components/layout/AdminHeader.jsx';

export default function AdminLayout() {
    // State quản lý Sidebar
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [isMobile, setIsMobile] = useState(false);

    // Xử lý Responsive: Tự động đóng/mở dựa trên kích thước màn hình
    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth < 1024) { // Dưới 1024px (Mobile/Tablet)
                setIsMobile(true);
                setIsSidebarOpen(false); // Mặc định ẩn Sidebar
            } else { // Màn hình PC
                setIsMobile(false);
                setIsSidebarOpen(true); // Mặc định hiện Sidebar
            }
        };

        // Chạy lần đầu khi load trang
        handleResize();

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    return (
        <div className="flex h-screen bg-gray-50 overflow-hidden font-sans">
            {/* Truyền State xuống Sidebar */}
            <AdminSidebar
                isOpen={isSidebarOpen}
                setIsOpen={setIsSidebarOpen}
                isMobile={isMobile}
            />

            {/* Khu vực Nội dung chính */}
            <div className="flex-1 flex flex-col h-screen overflow-hidden relative w-full">
                {/* Header (Truyền hàm bật/tắt cho nút Hamburger) */}
                <AdminHeader
                    toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
                />

                {/* Vùng chứa nội dung linh động */}
                <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-4 lg:p-6">
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 lg:p-6 min-h-full">
                        <Outlet />
                    </div>
                </main>
            </div>

            {/* Màn đen mờ (Overlay) dùng riêng cho Mobile khi mở Sidebar */}
            {isMobile && isSidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/40 z-20 backdrop-blur-sm lg:hidden transition-opacity"
                    onClick={() => setIsSidebarOpen(false)}
                ></div>
            )}
        </div>
    );
}