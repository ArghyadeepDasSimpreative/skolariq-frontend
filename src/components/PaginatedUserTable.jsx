import { useState } from "react";
import { GrPowerReset } from "react-icons/gr";

const PaginatedUserTable = ({ testUsers = [], isSaving, handleResetSchedule }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [entriesPerPage, setEntriesPerPage] = useState(100);

  const totalPages = Math.ceil(testUsers.length / entriesPerPage);
  const paginatedUsers = testUsers.slice(
    (currentPage - 1) * entriesPerPage,
    currentPage * entriesPerPage
  );

  const getStatusText = (status) =>
    status === 0 ? "Not participated" : status === 1 ? "Suspended" : "Completed";

  const changePage = (page) => {
    if (page >= 1 && page <= totalPages) setCurrentPage(page);
  };

  const handlePerPageChange = (e) => {
    setEntriesPerPage(parseInt(e.target.value));
    setCurrentPage(1); // reset to page 1 when per-page value changes
  };

  return (
    <div className="w-full">
      {/* Top Bar */}
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm text-gray-700">
          Showing {(currentPage - 1) * entriesPerPage + 1} –{" "}
          {Math.min(currentPage * entriesPerPage, testUsers.length)} of {testUsers.length}
        </span>

        <div className="flex items-center space-x-2">
          <label htmlFor="perPage" className="text-sm text-gray-600">
            Rows per page:
          </label>
          <select
            id="perPage"
            className="border border-gray-300 rounded px-2 py-1 text-sm"
            value={entriesPerPage}
            onChange={handlePerPageChange}
          >
            {[25, 50, 100, 200].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <table className="min-w-full bg-white rounded-lg shadow mb-4">
        <thead>
          <tr className="bg-gray-100 text-gray-700 text-left text-sm">
            <th className="px-4 py-2 border-b">#</th>
            <th className="px-4 py-2 border-b">Name</th>
            <th className="px-4 py-2 border-b">Email</th>
            <th className="px-4 py-2 border-b">Phone</th>
            <th className="px-4 py-2 border-b">Institute</th>
            <th className="px-4 py-2 border-b">Participation Status</th>
            <th className="px-4 py-2 border-b">Action</th>
          </tr>
        </thead>
        <tbody>
          {paginatedUsers.map((user, index) => {
            const details = { ...user.user_details, institute: user.institute };

            return (
              <tr
                key={index}
                className="text-sm text-gray-800 border-b hover:bg-gray-50"
              >
                <td className="px-4 py-2">
                  {(currentPage - 1) * entriesPerPage + index + 1}
                </td>
                <td className="px-4 py-2">{details.user_name || "Unnamed Student"}</td>
                <td className="px-4 py-2">{details.email || "N/A"}</td>
                <td className="px-4 py-2">{details.phone_number || "N/A"}</td>
                <td className="px-4 py-2">{details.institute || "N/A"}</td>
                <td className="px-4 py-2">{getStatusText(user.participation_status)}</td>
                <td className="px-4 py-2">
                  <button
                    title="Reset Schedule"
                    className={`flex items-center bg-green-500 text-white px-3 py-1 rounded transition ${
                      user.participation_status !== 1 || isSaving
                        ? "opacity-50 cursor-not-allowed"
                        : "hover:bg-green-600"
                    }`}
                    onClick={() => handleResetSchedule(details.id)}
                    disabled={user.participation_status !== 1 || isSaving}
                  >
                    <GrPowerReset size={15} />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Pagination Controls */}
      <div className="flex justify-end items-center space-x-1 text-sm text-gray-600">
        <button
          className="px-3 py-1 rounded bg-gray-200 hover:bg-gray-300 disabled:opacity-50"
          onClick={() => changePage(currentPage - 1)}
          disabled={currentPage === 1}
        >
          Prev
        </button>
        {Array.from({ length: totalPages }, (_, i) => (
          <button
            key={i}
            className={`px-3 py-1 rounded ${
              currentPage === i + 1
                ? "bg-blue-500 text-white"
                : "bg-gray-200 hover:bg-gray-300"
            }`}
            onClick={() => changePage(i + 1)}
          >
            {i + 1}
          </button>
        ))}
        <button
          className="px-3 py-1 rounded bg-gray-200 hover:bg-gray-300 disabled:opacity-50"
          onClick={() => changePage(currentPage + 1)}
          disabled={currentPage === totalPages}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default PaginatedUserTable;
