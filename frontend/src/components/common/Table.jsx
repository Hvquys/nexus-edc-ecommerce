export default function Table({ columns, data, isLoading }) {
    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center py-20 space-y-4">
                <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-gray-500 text-sm animate-pulse">Đang tải dữ liệu hệ thống...</p>
            </div>
        );
    }

    if (!data || data.length === 0) {
        return (
            <div className="text-center py-20 bg-white rounded-xl border-2 border-dashed border-gray-200">
                <p className="text-gray-400">Không tìm thấy dữ liệu phù hợp.</p>
            </div>
        );
    }

    return (
        <div className="w-full overflow-hidden bg-white rounded-xl shadow-sm border border-gray-200">
            {/* Container cuộn ngang cho mobile */}
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-gray-50/50 border-b border-gray-200">
                    <tr>
                        {columns.map((col, index) => (
                            <th
                                key={index}
                                className="px-4 py-4 text-[11px] md:text-xs font-bold text-gray-500 uppercase tracking-wider"
                            >
                                {col.label}
                            </th>
                        ))}
                    </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                    {data.map((row, rowIndex) => (
                        <tr key={rowIndex} className="hover:bg-primary-50/30 transition-colors group">
                            {columns.map((col, colIndex) => (
                                <td key={colIndex} className="px-4 py-4 text-xs md:text-sm text-gray-700 whitespace-nowrap">
                                    {col.render ? col.render(row) : row[col.key]}
                                </td>
                            ))}
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}