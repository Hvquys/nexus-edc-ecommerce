import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Hàm cn (classNames) sẽ gộp các class lại và tự động ưu tiên class viết sau nếu có xung đột
export function cn(...inputs) {
    return twMerge(clsx(inputs));
}