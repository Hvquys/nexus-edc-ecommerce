import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Nhập các Khung giao diện (Layouts)
import MainLayout from './layouts/MainLayout';
import AdminLayout from './layouts/AdminLayout';

// Nhập Người gác cổng
import ProtectedRoute from './components/layout/ProtectedRoute';

// Nhập các Trang (Pages)
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import ProfilePage from './pages/customer/ProfilePage';
import HomePage from './pages/customer/HomePage';
import AdminUserListPage from './pages/admin/AdminUserListPage';
import AdminProductPage from './pages/admin/AdminProductPage';
import AdminCategoryPage from './pages/admin/AdminCategoryPage';
import AdminOrderListPage from './pages/admin/AdminOrderListPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import ProductDetailPage from './pages/customer/ProductDetailPage';
import ProductsPage from './pages/customer/ProductsPage';
import CartPage from './pages/customer/CartPage';
import ShippingPage from './pages/customer/Checkout/ShippingPage';
import PaymentPage from './pages/customer/Checkout/PaymentPage';
import PlaceOrderPage from './pages/customer/Checkout/PlaceOrderPage';
import OrderDetailPage from './pages/customer/OrderDetailPage';
import MyOrdersPage from './pages/customer/Profile/MyOrdersPage';


const App = () => {
    return (
        <BrowserRouter>
            {/* Nhúng Toaster ở mức cao nhất để thông báo hiển thị đè lên mọi trang */}
            <Toaster
                position="top-center"
                toastOptions={{
                    duration: 3000,
                    style: { background: '#333', color: '#fff' }
                }}
            />

            <Routes>
                {/* ========================================== */}
                {/* LUỒNG KHÁCH HÀNG (Sử dụng MainLayout)        */}
                {/* ========================================== */}
                <Route path="/" element={<MainLayout />}>
                    {/* Các trang ai cũng vào được */}
                    <Route index element={<HomePage />} />
                    <Route path="login" element={<LoginPage />} />
                    <Route path="register" element={<RegisterPage />} />
                    <Route path="products" element={<ProductsPage />} />
                    <Route path="product/:slug" element={<ProductDetailPage />} />
                    <Route path="cart" element={<CartPage />} />

                    {/* Các trang YÊU CẦU ĐĂNG NHẬP (Lớp bảo vệ 1) */}
                    <Route element={<ProtectedRoute />}>
                        <Route path="profile" element={<ProfilePage />} />
                        <Route path="/shipping" element={<ShippingPage />} />
                        <Route path="/payment" element={<PaymentPage />} />
                        <Route path="/placeorder" element={<PlaceOrderPage />} />
                        <Route path="order/:id" element={<OrderDetailPage />} />
                        <Route path="profile/orders" element={<MyOrdersPage />} />
                    </Route>
                </Route>

                {/* ========================================== */}
                {/* LUỒNG QUẢN TRỊ VIÊN (Sử dụng AdminLayout)    */}
                {/* ========================================== */}

                {/* Lớp bảo vệ 2: Yêu cầu Đăng nhập VÀ quyền Admin */}
                <Route path="/admin" element={<ProtectedRoute adminOnly={true} />}>
                    {/* THAY THẾ DIV TẠM BẰNG ADMINLAYOUT */}
                    <Route element={<AdminLayout />}>
                        {/* Trang Dashboard tạm thời */}
                        <Route index element={<AdminDashboard />} />
                        <Route path="dashboard" element={<AdminDashboard />} />
                        <Route path="users" element={<AdminUserListPage />} />
                        <Route path="products" element={<AdminProductPage />} />
                        <Route path="categories" element={<AdminCategoryPage />} />

                        <Route path="orders" element={<AdminOrderListPage />} />


                    </Route>
                </Route>
            </Routes>
        </BrowserRouter>
    );
};

export default App;