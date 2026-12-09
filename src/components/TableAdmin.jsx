import React, { useState, useMemo } from 'react';
import { FaEdit, FaTrashAlt, FaEye } from 'react-icons/fa';

const TableAdmin = ({
  columns,
  data,
  onEdit,
  onDelete,
  onView,
  deleteShow = true,
  editShow = true,
  viewShow = true,
  perPageOptions = [5, 10, 20, 100],
  enableInternalPagination = true,
  showSearchBox=true
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(perPageOptions[3]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOrder, setSortOrder] = useState(null);
  const [sortKey, setSortKey] = useState(null);

  // Filter (search)
  const filteredData = useMemo(() => {
    let baseData = data;
    if (searchTerm) {
      baseData = data.filter((row) =>
        columns.some((col) =>
          String(row[col.key] ?? '')
            .toLowerCase()
            .includes(searchTerm.toLowerCase())
        )
      );
    }
    return baseData;
  }, [data, searchTerm, columns]);

  // Pagination (only if enabled)
  const paginatedData = useMemo(() => {
    if (!enableInternalPagination) {
      return filteredData;
    }
    return filteredData.slice((currentPage - 1) * perPage, currentPage * perPage);
  }, [filteredData, currentPage, perPage, enableInternalPagination]);

  // Sort (on user action) – applied to the data that will be rendered
  const sortedData = useMemo(() => {
    if (!sortKey || !sortOrder) return paginatedData;
    let result = [...paginatedData];
    result.sort((a, b) => {
      const valueA = a[sortKey];
      const valueB = b[sortKey];
      if (typeof valueA === 'string' && typeof valueB === 'string') {
        return sortOrder === 'A-Z'
          ? valueA.localeCompare(valueB)
          : valueB.localeCompare(valueA);
      }
      return sortOrder === 'A-Z' ? (valueA ?? 0) - (valueB ?? 0) : (valueB ?? 0) - (valueA ?? 0);
    });
    return result;
  }, [paginatedData, sortKey, sortOrder]);

  const totalPages = enableInternalPagination
    ? Math.ceil(filteredData.length / perPage) || 1
    : 1;

  const handlePerPageChange = (e) => {
    const newPerPage = Number(e.target.value);
    setPerPage(newPerPage);
    setCurrentPage(1);
  };

  const handleHeaderClick = (colKey) => {
    setSortKey(colKey);
    setSortOrder((prev) => (!prev || prev === 'Z-A' ? 'A-Z' : 'Z-A'));
  };

  return (
    <div className="w-full py-4">
      {showSearchBox && <input
        type="text"
        placeholder="Search..."
        className="mb-4 px-4 py-2 border border-gray-300 rounded-md"
        value={searchTerm}
        onChange={(e) => {
          setCurrentPage(1);
          setSearchTerm(e.target.value);
        }}
      />}
      <table className="w-full border-collapse border border-gray-300 bg-white">
        <thead>
          <tr className="text-left text-sm border-b border-gray-300">
            {columns.map((col) => (
              <th
                key={col.key}
                className="px-4 py-2 font-medium text-gray-800 cursor-pointer"
                onClick={() => handleHeaderClick(col.key)}
              >
                {col.label}
                {sortKey === col.key && (sortOrder === 'A-Z' ? ' 🔼' : ' 🔽')}
              </th>
            ))}
            {(viewShow || deleteShow || editShow) && (
              <th className="px-4 py-2">Actions</th>
            )}
          </tr>
        </thead>
        <tbody>
          {sortedData.length > 0 ? (
            sortedData.map((row, rowIndex) => (
              <tr key={rowIndex} className="border-b border-gray-300">
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className="px-4 py-2 text-gray-700 text-sm max-w-[200px]"
                  >
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
                {(viewShow || deleteShow || editShow) && (
                  <td className="px-4 py-2 text-gray-700 text-sm">
                    <div className="flex items-center space-x-2">
                      {viewShow && (
                        <button
                          onClick={() => onView?.(row)}
                          className="bg-blue-500 text-white hover:bg-blue-600 rounded-full p-2 transition-colors duration-200 cursor-pointer"
                        >
                          <FaEye size={16} />
                        </button>
                      )}
                      {editShow && (
                        <button
                          onClick={() => onEdit?.(row)}
                          className="bg-green-500 text-white hover:bg-green-600 rounded-full p-2 transition-colors duration-200 cursor-pointer"
                        >
                          <FaEdit size={16} />
                        </button>
                      )}
                      {deleteShow && (
                        <button
                          onClick={() => onDelete?.(row)}
                          className="bg-red-500 text-white hover:bg-red-600 rounded-full p-2 transition-colors duration-200 cursor-pointer"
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
              <td
                colSpan={columns.length + (viewShow || deleteShow || editShow ? 1 : 0)}
                className="px-4 py-2 text-center text-gray-500"
              >
                No data available
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {enableInternalPagination && (
        <div className="flex justify-between items-center mt-4">
          <div>
            <label className="text-gray-700 font-medium mr-2">
              Rows per page:
            </label>
            <select
              value={perPage}
              onChange={handlePerPageChange}
              className="border border-gray-300 rounded-md px-3 py-1 text-sm focus:outline-none bg-white"
            >
              {perPageOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className={`bg-white px-3 py-1 border border-gray-300 rounded-md text-sm ${
                currentPage === 1
                  ? 'text-gray-400 cursor-not-allowed'
                  : 'hover:bg-gray-100'
              }`}
            >
              Prev
            </button>
            <span className="text-gray-700 font-medium px-3">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() =>
                setCurrentPage((prev) => Math.min(prev + 1, totalPages))
              }
              disabled={currentPage === totalPages || totalPages === 0}
              className={`bg-white px-3 py-1 border border-gray-300 rounded-md text-sm ${
                currentPage === totalPages || totalPages === 0
                  ? 'text-gray-400 cursor-not-allowed'
                  : 'hover:bg-gray-100'
              }`}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default TableAdmin;
