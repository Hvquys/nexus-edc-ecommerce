import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCheckoutStore } from '../../../store/checkoutStore';
import CheckoutSteps from '../../../components/common/CheckoutSteps';
import Button from '../../../components/common/Button';
import axios from 'axios';

export default function ShippingPage() {
    const navigate = useNavigate();
    const { shippingAddress, saveShippingAddress } = useCheckoutStore();

    const [formData, setFormData] = useState(shippingAddress);
    const [provinces, setProvinces] = useState([]);
    const [districts, setDistricts] = useState([]);
    const [wards, setWards] = useState([]);

    // 1. Fetch Tỉnh/Thành phố
    useEffect(() => {
        const fetchProvinces = async () => {
            const { data } = await axios.get('https://provinces.open-api.vn/api/p/');
            setProvinces(data);
        };
        fetchProvinces();
    }, []);

    // 2. Fetch Quận/Huyện khi Tỉnh thay đổi
    const handleProvinceChange = async (e) => {
        const pCode = provinces.find(p => p.name === e.target.value)?.code;
        setFormData({ ...formData, province: e.target.value, district: '', ward: '' });
        if (pCode) {
            const { data } = await axios.get(`https://provinces.open-api.vn/api/p/${pCode}?depth=2`);
            setDistricts(data.districts);
        }
    };

    // 3. Fetch Phường/Xã khi Huyện thay đổi
    const handleDistrictChange = async (e) => {
        const dCode = districts.find(d => d.name === e.target.value)?.code;
        setFormData({ ...formData, district: e.target.value, ward: '' });
        if (dCode) {
            const { data } = await axios.get(`https://provinces.open-api.vn/api/d/${dCode}?depth=2`);
            setWards(data.wards);
        }
    };

    const submitHandler = (e) => {
        e.preventDefault();
        saveShippingAddress(formData);
        navigate('/payment');
    };

    return (
        <div className="bg-gray-50 min-h-screen py-10">
            <div className="max-w-3xl mx-auto px-4">
                <CheckoutSteps step1 />

                <div className="bg-white p-6 md:p-10 rounded-2xl shadow-sm border border-gray-100">
                    <h2 className="text-2xl font-bold text-gray-900 mb-8">Thông tin giao hàng</h2>

                    <form onSubmit={submitHandler} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Họ tên người nhận *</label>
                                <input required type="text" value={formData.receiverName} onChange={(e) => setFormData({...formData, receiverName: e.target.value})} className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none" placeholder="VD: Nguyễn Văn A" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Số điện thoại *</label>
                                <input required type="tel" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none" placeholder="Số điện thoại liên hệ" />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Tỉnh / Thành phố *</label>
                                <select required value={formData.province} onChange={handleProvinceChange} className="w-full p-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-primary-500 bg-white">
                                    <option value="">Chọn Tỉnh/Thành</option>
                                    {provinces.map(p => <option key={p.code} value={p.name}>{p.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Quận / Huyện *</label>
                                <select required value={formData.district} onChange={handleDistrictChange} disabled={!formData.province} className="w-full p-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-primary-500 bg-white disabled:bg-gray-50">
                                    <option value="">Chọn Quận/Huyện</option>
                                    {districts.map(d => <option key={d.code} value={d.name}>{d.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Phường / Xã *</label>
                                <select required value={formData.ward} onChange={(e) => setFormData({...formData, ward: e.target.value})} disabled={!formData.district} className="w-full p-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-primary-500 bg-white disabled:bg-gray-50">
                                    <option value="">Chọn Phường/Xã</option>
                                    {wards.map(w => <option key={w.code} value={w.name}>{w.name}</option>)}
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Địa chỉ chi tiết *</label>
                            <input required type="text" value={formData.detail} onChange={(e) => setFormData({...formData, detail: e.target.value})} className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none" placeholder="Số nhà, tên đường..." />
                        </div>

                        <div className="pt-4">
                            <Button type="submit" className="w-full py-4 text-lg">Tiếp tục: Chọn thanh toán</Button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}