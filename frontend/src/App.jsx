import { BrowserRouter, Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import ProductDetailPage from './pages/ProductDetailPage';

function App() {
    return (
        // BrowserRouter bao bọc toàn bộ app để bật tính năng chuyển trang
        <BrowserRouter>
            {/* Routes chứa các con đường (Route) */}
            <Routes>
                {/* Đường dẫn "/" (Trang chủ) -> Gọi HomePage */}
                <Route path="/" element={<HomePage />} />

                {/* Đường dẫn có /product/:id -> Gọi ProductDetailPage */}
                <Route path="/product/:id" element={<ProductDetailPage />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;