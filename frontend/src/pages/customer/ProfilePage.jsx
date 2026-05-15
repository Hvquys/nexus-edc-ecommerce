import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import api from '../../utils/api.js'
import Button from '../../components/common/Button';
import { useAuthStore } from '../../store/authStore';

export default function ProfilePage() {
    const { userInfo } = useAuthStore();
    const setAuthStore = useAuthStore.setState;

    // States cho từng phần
    const [name, setName] = useState('');
    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [address, setAddress] = useState({
        receiverName: '', phone: '', province: '', district: '', ward: '', detail: ''
    });

    const [isLoading, setIsLoading] = useState(true);
    const [loadingSection, setLoadingSection] = useState(''); // 'name', 'password', 'address'

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const { data } = await api.get('/users/profile');
                setName(data.data.name || '');
                if (data.data.shippingAddress) setAddress(data.data.shippingAddress);
            } catch (error) {
                toast.error(error.response?.data?.message || 'Lỗi tải thông tin');
            } finally {
                setIsLoading(false);
            }
        };
        fetchProfile();
    }, []);

    const handleUpdateName = async (e) => {
        e.preventDefault();
        setLoadingSection('name');
        try {
            const { data } = await api.put('/users/profile/name', { name });
            setAuthStore({ userInfo: { ...userInfo, name: data.data.name } });
            toast.success('Đã cập nhật tên');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Lỗi cập nhật tên');
        } finally { setLoadingSection(''); }
    };

    const handleUpdatePassword = async (e) => {
        e.preventDefault();
        if (!oldPassword || !newPassword) return toast.error('Vui lòng nhập đủ mật khẩu');
        setLoadingSection('password');
        try {
            await api.put('/users/profile/password', { oldPassword, newPassword });
            setOldPassword(''); setNewPassword('');
            toast.success('Đã đổi mật khẩu');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Mật khẩu cũ không đúng');
        } finally { setLoadingSection(''); }
    };

    const handleUpdateAddress = async (e) => {
        e.preventDefault();
        setLoadingSection('address');
        try {
            await api.put('/users/profile/address', address);
            toast.success('Đã cập nhật địa chỉ');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Lỗi cập nhật địa chỉ');
        } finally { setLoadingSection(''); }
    };

    if (isLoading) return <div className="p-10 text-center animate-pulse">Đang tải hồ sơ...</div>;

    return (
        <div className="max-w-4xl mx-auto p-6 space-y-8">
            <h1 className="text-2xl font-bold">Hồ sơ của tôi</h1>

            {/* PHẦN 1: TÊN */}
            <section className="bg-white p-6 rounded-lg border border-gray-200">
                <h2 className="text-lg font-semibold mb-4">Thông tin cơ bản</h2>
                <form onSubmit={handleUpdateName} className="flex gap-4 items-end">
                    <div className="flex-1">
                        <label className="text-sm text-gray-500">Họ và Tên</label>
                        <input
                            className="w-full border p-2 rounded mt-1"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                    </div>
                    <Button disabled={loadingSection === 'name'}>
                        {loadingSection === 'name' ? '...' : 'Lưu tên'}
                    </Button>
                </form>
            </section>

            {/* PHẦN 2: MẬT KHẨU */}
            <section className="bg-white p-6 rounded-lg border border-gray-200">
                <h2 className="text-lg font-semibold mb-4">Bảo mật</h2>
                <form onSubmit={handleUpdatePassword} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm text-gray-500">Mật khẩu cũ</label>
                            <input
                                type="password" className="w-full border p-2 rounded mt-1"
                                value={oldPassword} onChange={(e) => setOldPassword(e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="text-sm text-gray-500">Mật khẩu mới</label>
                            <input
                                type="password" className="w-full border p-2 rounded mt-1"
                                value={newPassword} onChange={(e) => setNewPassword(e.target.value)}
                            />
                        </div>
                    </div>
                    <Button disabled={loadingSection === 'password'}>
                        {loadingSection === 'password' ? '...' : 'Đổi mật khẩu'}
                    </Button>
                </form>
            </section>

            {/* PHẦN 3: ĐỊA CHỈ */}
            <section className="bg-white p-6 rounded-lg border border-gray-200">
                <h2 className="text-lg font-semibold mb-4">Địa chỉ giao hàng</h2>
                <form onSubmit={handleUpdateAddress} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <input placeholder="Tên người nhận" className="border p-2 rounded" value={address.receiverName} onChange={e => setAddress({...address, receiverName: e.target.value})} />
                        <input placeholder="Số điện thoại" className="border p-2 rounded" value={address.phone} onChange={e => setAddress({...address, phone: e.target.value})} />
                        <input placeholder="Tỉnh/Thành phố" className="border p-2 rounded" value={address.province} onChange={e => setAddress({...address, province: e.target.value})} />
                        <input placeholder="Quận/Huyện" className="border p-2 rounded" value={address.district} onChange={e => setAddress({...address, district: e.target.value})} />
                        <input placeholder="Phường/Xã" className="border p-2 rounded" value={address.ward} onChange={e => setAddress({...address, ward: e.target.value})} />
                        <input placeholder="Địa chỉ chi tiết" className="border p-2 rounded" value={address.detail} onChange={e => setAddress({...address, detail: e.target.value})} />
                    </div>
                    <Button disabled={loadingSection === 'address'}>
                        {loadingSection === 'address' ? '...' : 'Lưu địa chỉ'}
                    </Button>
                </form>
            </section>
        </div>
    );
}