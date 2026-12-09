// import React from 'react';

// function ChangeInstituteModal({
//   isOpen,
//   title,
//   message,
//   onCancel,
//   onConfirm,
//   options,
//   selected,
//   setSelected
// }) {
//   if (!isOpen) return null;

//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-white/70">
//       <div className="bg-white p-6 rounded-2xl shadow-xl w-[90%] max-w-lg">
//         <h2 className="text-xl font-semibold mb-2">{title}</h2>
//         <p className="text-gray-600 mb-4">{message}</p>

//         <select
//           value={selected}
//           onChange={(e) => setSelected(e.target.value)}
//           className="w-full mb-4 p-2 border border-gray-300 rounded"
//         >
//           <option value="">-- Select Institute --</option>
//           {options.map((opt) => (
//             <option key={opt.value} value={opt.value}>
//               {opt.label}
//             </option>
//           ))}
//         </select>

//         <div className="flex justify-end space-x-2">
//           <button onClick={onCancel} className="bg-gray-300 px-4 py-2 rounded hover:bg-gray-400">
//             Cancel
//           </button>
//           <button onClick={onConfirm} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
//             Confirm
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default ChangeInstituteModal;

import React from "react";

function ChangeInstituteModal({
  isOpen,
  title,
  message,
  onCancel,
  onConfirm,
  options,
  selected,
  setSelected,
  // NEW optional prop — Case 1 pending institutes shown inside modal
  pendingInstitutes = [],
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-white/70 px-4">
      <div className="bg-white p-5 sm:p-6 rounded-2xl shadow-xl w-[90%] max-w-lg border border-gray-100">

        {/* Header */}
        <h2 className="text-xl font-semibold mb-1 text-gray-900">{title}</h2>
        <p className="text-gray-500 text-sm leading-relaxed mb-4">{message}</p>

        {/* ── Accessible institutes — radio cards ── */}
        {options.length > 0 && (
          <div className="space-y-2 mb-4 max-h-[200px] overflow-y-auto pr-1">
            {options.map((opt) => {
              const isSelected = selected === opt.value.toString();
              return (
                <label
                  key={opt.value}
                  className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl border cursor-pointer transition-colors ${isSelected
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200 bg-gray-50 hover:bg-gray-100"
                    }`}
                >
                  <input
                    type="radio"
                    name="institute"
                    value={opt.value}
                    checked={isSelected}
                    onChange={(e) => setSelected(e.target.value)}
                    className="accent-blue-600 h-4 w-4 flex-shrink-0"
                  />
                  <span
                    className={`text-sm font-medium ${isSelected ? "text-blue-800" : "text-gray-800"
                      }`}
                  >
                    {opt.label}
                  </span>
                </label>
              );
            })}
          </div>
        )}

        {/* ── Case 1: pending institutes shown below selectable ones ── */}
        {pendingInstitutes.length > 0 && (
          <div className="mb-4">
            {/* Divider + label */}
            <div className="flex items-center gap-2 mb-2">
              <div className="flex-grow h-px bg-amber-100" />
              <p className="text-[10px] font-semibold text-amber-600 uppercase tracking-wider whitespace-nowrap">
                Pending verification — cannot log in yet
              </p>
              <div className="flex-grow h-px bg-amber-100" />
            </div>

            <div className="space-y-1.5 max-h-[150px] overflow-y-auto pr-1">
              {pendingInstitutes.map((inst, index) => (
                <div
                  key={`${inst.institute_id || inst.institute_name}-${index}`}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl border border-amber-200 bg-amber-50"
                >
                  {/* Lock icon — inline SVG, no new dep */}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4 flex-shrink-0 text-amber-500"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">
                      {inst.institute_name}
                    </p>
                    <p className="text-[10px] text-amber-700 capitalize mt-0.5">
                      Status: {inst.verification_status}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-2 pt-1">
          <button
            onClick={onCancel}
            className="px-4 py-2 rounded-lg text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={!selected}
            className="px-4 py-2 rounded-lg text-sm font-medium text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            style={{
              background: "linear-gradient(to right, #6282E7, #244ED3)",
            }}
          >
            Confirm
          </button>
        </div>

      </div>
    </div>
  );
}

export default ChangeInstituteModal;