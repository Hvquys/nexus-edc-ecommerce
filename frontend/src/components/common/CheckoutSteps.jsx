import { Check } from 'lucide-react';

export default function CheckoutSteps({ step1, step2, step3 }) {
    const steps = [
        { id: 1, name: 'Vận chuyển', active: step1 },
        { id: 2, name: 'Thanh toán', active: step2 },
        { id: 3, name: 'Hoàn tất', active: step3 },
    ];

    return (
        <div className="flex items-center justify-center gap-2 mb-10 overflow-x-auto py-2">
            {steps.map((s, index) => (
                <div key={s.id} className="flex items-center">
                    <div className="flex flex-col items-center gap-2 min-w-[80px]">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${s.active ? 'bg-primary-600 text-white' : 'bg-gray-200 text-gray-500'}`}>
                            {s.active && index < (steps.findIndex(st => !st.active) === -1 ? 3 : steps.findIndex(st => !st.active)) ? <Check size={16}/> : s.id}
                        </div>
                        <span className={`text-xs font-bold uppercase tracking-wider ${s.active ? 'text-primary-600' : 'text-gray-400'}`}>
                            {s.name}
                        </span>
                    </div>
                    {index < steps.length - 1 && (
                        <div className={`w-12 sm:w-20 h-0.5 mx-2 mb-6 ${steps[index + 1].active ? 'bg-primary-600' : 'bg-gray-200'}`} />
                    )}
                </div>
            ))}
        </div>
    );
}