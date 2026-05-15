import { Outlet } from 'react-router-dom';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';

export default function MainLayout() {
    return (
        <div className="flex flex-col min-h-screen">
            <Header />

            {/* Vùng không gian giãn nở (flex-grow) để đẩy Footer xuống đáy */}
            <main className="flex-grow container mx-auto px-4 py-8">
                <Outlet /> {/* <-- Nội dung các trang sẽ được "bơm" vào đây */}
            </main>

            <Footer />
        </div>
    );
}