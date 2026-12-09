import { FaEdit, FaTrashAlt, FaEye } from 'react-icons/fa';
import Spinner from './Spinner';

const SimpleTable = ({
    columns = [],
    data = [],
    loading = false,
    onEdit,
    onDelete,
    onView,
    editShow = true,
    deleteShow = true,
    viewShow = true,
}) => {
    return (
        <div className="w-full py-4">
            {loading ? (
                <div className='flex flex-col justify-center items-center'>
                    <Spinner />
                </div>
            ) : (
                <table className="w-full border-collapse border border-gray-300 bg-white">
                    <thead>
                        <tr className="text-left text-sm border-b border-gray-300">
                            {columns.map((col) => (
                                <th key={col.key} className="px-4 py-2 font-medium text-gray-800">
                                    {col.label}
                                </th>
                            ))}
                            {(viewShow || editShow || deleteShow) && (
                                <th className="px-4 py-2">Actions</th>
                            )}
                        </tr>
                    </thead>

                    <tbody>
                        {data.length > 0 ? (
                            data.map((row, rowIndex) => (
                                <tr key={rowIndex} className="border-b border-gray-300">
                                    {columns.map((col) => (
                                        <td key={col.key} className="px-4 py-2 text-gray-700 text-sm">
                                            {col.render ? col.render(row) : row[col.key]}
                                        </td>
                                    ))}
                                    {(viewShow || editShow || deleteShow) && (
                                        <td className="px-4 py-2 text-gray-700 text-sm">
                                            <div className="flex items-center space-x-2">
                                                {viewShow && (
                                                    <button
                                                        onClick={() => onView?.(row)}
                                                        className="bg-blue-500 text-white hover:bg-blue-600 rounded-full p-2 transition-colors"
                                                    >
                                                        <FaEye size={16} />
                                                    </button>
                                                )}
                                                {editShow && (
                                                    <button
                                                        onClick={() => onEdit?.(row)}
                                                        className="bg-green-500 text-white hover:bg-green-600 rounded-full p-2 transition-colors"
                                                    >
                                                        <FaEdit size={16} />
                                                    </button>
                                                )}
                                                {deleteShow && (
                                                    <button
                                                        onClick={() => onDelete?.(row)}
                                                        className="bg-red-500 text-white hover:bg-red-600 rounded-full p-2 transition-colors"
                                                    >
                                                        <FaTrashAlt size={16} />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    )}
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={columns.length + 1} className="px-4 py-4 text-center text-gray-500">
                                    No data available
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            )}
        </div>
    );
};

export default SimpleTable;
