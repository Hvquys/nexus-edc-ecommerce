import { cn } from '../../utils/twMerge';
import { Loader2 } from 'lucide-react';

export default function Button({
                                   children,
                                   className,
                                   variant = 'primary',
                                   isLoading = false,
                                   disabled,
                                   ...props
                               }) {
    const baseStyle = "px-4 py-2 text-sm rounded-md font-semibold transition-all duration-200 flex items-center justify-center gap-2 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed disabled:active:scale-100";

    const variants = {
        primary: "bg-primary-600 text-white hover:bg-primary-700 shadow-sm",
        outline: "border border-gray-300 text-gray-700 bg-white hover:bg-gray-50",
        danger: "bg-red-500 text-white hover:bg-red-600 shadow-sm",
        ghost: "bg-transparent text-gray-600 hover:bg-gray-100",
    };

    return (
        <button
            className={cn(baseStyle, variants[variant], className)}
            disabled={disabled || isLoading}
            {...props}
        >
            {isLoading && <Loader2 className="animate-spin" size={16} />}
            {children}
        </button>
    );
}