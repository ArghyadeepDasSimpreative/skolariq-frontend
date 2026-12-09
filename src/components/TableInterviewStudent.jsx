import React, { useState } from "react";
import { IoChevronDown, IoChevronUp } from "react-icons/io5";

function TableInterviewStudent({ columns, data = [], actions = [], renderExpandedRow }) {
  const [expandedId, setExpandedId] = useState(null);

  const toggleExpand = (id) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };
  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case "scheduled":
        return "bg-[#5B61FF] text-white";
      case "completed":
        return "bg-[#4CAF50] text-white";
      case "inprogress":
        return "bg-[#FF9800] text-white";
      case "ongoing":
        return "bg-[#FF9800] text-white";
      case "cancelled":
        return "bg-[#f44336] text-white";
      case "expired":
        return "bg-[#f44336] text-white";
      default:
        return "bg-gray-200 text-gray-700";
    }
  };

  return (
    <div className="overflow-x-auto bg-white rounded shadow">
      <table className="min-w-full bg-white rounded-lg border border-gray-200 overflow-hidden">
        <thead className="bg-gray-50 text-sm font-medium text-gray-700">
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                className="px-4 py-3 text-left whitespace-nowrap"
              >
                {col.label}
              </th>
            ))}
            {actions.length > 0 && (
              <th className="px-4 py-3 text-left whitespace-nowrap">
                Actions
              </th>
            )}
          </tr>
        </thead>
        <tbody className="text-sm text-gray-700">
          {data.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length + (actions.length > 0 ? 1 : 0)}
                className="px-4 py-4 text-center"
              >
                No data available.
              </td>
            </tr>
          ) : (
            data.map((item, index) => (
              <React.Fragment key={index}>
                <tr
                  className={`border-t border-gray-100 hover:bg-gray-50 transition-all duration-150 ${
                    renderExpandedRow ? "cursor-pointer" : ""
                  }`}
                  onClick={() => {
                    if (renderExpandedRow) {
                      toggleExpand(item.id);
                    }
                  }}
                >
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-3 whitespace-nowrap">
                      {col.key === "status" ? (
                        <span
                          className={`text-xs font-semibold px-3 py-1 rounded-full inline-block ${getStatusStyle(
                            item[col.key]
                          )}`}
                        >
                          {item[col.key]}
                        </span>
                      ) : (
                        item[col.key]
                      )}
                    </td>
                  ))}
                  {actions.length > 0 && (
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        {actions.map((action) => (
                          <div key={action.key} className="relative group">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                if (action.key === "details") {
                                  toggleExpand(item.id);
                                  return;
                                }
                                action.handler?.(item);
                              }}
                              title={action.tooltip}
                              className={`w-8 h-8 flex items-center justify-center rounded-full cursor-pointer text-white
                              ${action.key === "view" ? "bg-[#7C4DFF]" : ""}
                              ${action.key === "details" ? "bg-[#0E38D8]" : ""}
                              hover:opacity-90 transition`}
                            >
                              {action.key === "details" ? (
                                expandedId === item.id ? (
                                  <IoChevronUp size={18} />
                                ) : (
                                  <IoChevronDown size={18} />
                                )
                              ) : (
                                action.icon
                              )}
                            </button>
                            {action.tooltip && (
                              <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-1 text-xs text-white bg-black rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-20">
                                {action.tooltip}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </td>
                  )}
                </tr>
                {renderExpandedRow && expandedId === item.id && (
                  <tr className="bg-gray-50">
                    <td
                      colSpan={columns.length + (actions.length > 0 ? 1 : 0)}
                      className="px-4 py-4"
                    >
                      {renderExpandedRow(item)}
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default TableInterviewStudent;
