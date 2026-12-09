// import React, { useState, useEffect, useRef } from 'react';

// const MultiSelectDropdown = ({
//   label,
//   options = [],
//   value = [],
//   onChange,
//   multiple = true,
//   readonly = false,
//   showSelectAll = false,
// }) => {

//   console.log('MultiSelectDropdown rendered with value:', value);
//   const [isOpen, setIsOpen] = useState(false);
//   const [search, setSearch] = useState('');
//   const dropdownRef = useRef(null);

//   const toggleDropdown = () => {
//     if (!readonly) {
//       setIsOpen(!isOpen);
//     }
//   };

//   const handleSelect = (option) => {
//     if (readonly) return;

//     if (multiple) {
//       const updated = value.includes(option.id)
//         ? value.filter((id) => id !== option.id)
//         : [...value, option.id];
//       onChange(updated);
//     } else {
//       onChange([option.id]);
//       setIsOpen(false);
//     }
//   };

//   const getSelectedNames = () => {
//     const selectedOptions = options.filter((o) => value.includes(o.id));
//     return multiple
//       ? selectedOptions.map((o) => o.name).join(', ')
//       : selectedOptions[0]?.name || 'Select option';
//   };

//   const filteredOptions = options.filter((option) =>
//     option.name.toLowerCase().includes(search.toLowerCase())
//   );

//   const areAllSelected =
//     filteredOptions.length > 0 &&
//     filteredOptions.every((o) => value.includes(o.id));

//   const handleSelectAll = () => {
//     if (readonly) return;

//     if (areAllSelected) {
//       const remaining = value.filter(
//         (id) => !filteredOptions.some((o) => o.id === id)
//       );
//       onChange(remaining);
//     } else {
//       const merged = Array.from(
//         new Set([...value, ...filteredOptions.map((o) => o.id)])
//       );
//       onChange(merged);
//     }
//   };

//   useEffect(() => {
//     const handleClickOutside = (event) => {
//       if (
//         dropdownRef.current &&
//         !dropdownRef.current.contains(event.target)
//       ) {
//         setIsOpen(false);
//       }
//     };
//     document.addEventListener('mousedown', handleClickOutside);
//     return () =>
//       document.removeEventListener('mousedown', handleClickOutside);
//   }, []);

//   return (
//     <div className="c-input-fld__wrapper relative" ref={dropdownRef}>
//       {label && <label className="c-input-label text-xs mb-2">{label}</label>}

//       <div
//         className={`border border-slate-400 rounded-md px-2.5 py-[7px] text-sm cursor-pointer bg-white ${
//           readonly ? 'cursor-not-allowed opacity-60' : ''
//         }`}
//         onClick={toggleDropdown}
//       >
//         {value.length
//           ? getSelectedNames()
//           : multiple
//           ? 'Select options'
//           : 'Select option'}
//       </div>

//       {isOpen && (
//         <div className="absolute z-10 mt-1 w-full bg-white border rounded-md shadow-lg">
//           <div className="flex flex-col max-h-48">
//             {/* Search Bar */}
//             <div className="p-2 border-b bg-white sticky top-0 z-10">
//               <input
//                 type="text"
//                 placeholder="Search..."
//                 value={search}
//                 onChange={(e) => setSearch(e.target.value)}
//                 className="w-full px-2 py-1 text-sm border rounded"
//               />
//             </div>

//             {/* Select All Option */}
//             {multiple && showSelectAll && filteredOptions.length > 0 && (
//               <div
//                 className="px-3 py-1.5 text-sm cursor-pointer hover:bg-gray-100 font-medium border-b flex items-center"
//                 onClick={handleSelectAll}
//               >
//                 <input
//                   type="checkbox"
//                   checked={areAllSelected}
//                   readOnly
//                   className="mr-2"
//                 />
//                 {areAllSelected ? 'Deselect All' : 'Select All'}
//               </div>
//             )}

//             {/* Scrollable Options */}
//             <div className="overflow-y-auto">
//               {filteredOptions.length > 0 ? (
//                 filteredOptions.map((option) => (
//                   <div
//                     key={option.id}
//                     className={`px-3 py-1.5 text-sm cursor-pointer hover:bg-gray-100 flex items-center ${
//                       value.includes(option.id)
//                         ? 'bg-gray-200 font-medium'
//                         : ''
//                     }`}
//                     onClick={() => handleSelect(option)}
//                   >
//                     {multiple && (
//                       <input
//                         type="checkbox"
//                         checked={value.includes(option.id)}
//                         readOnly
//                         className="mr-2"
//                       />
//                     )}
//                     {option.name}
//                   </div>
//                 ))
//               ) : (
//                 <div className="px-3 py-1.5 text-xs text-gray-500">
//                   No options found
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default MultiSelectDropdown;

import React, { useState, useEffect, useRef } from "react";

const MultiSelectDropdown = ({
  label,
  options = [],
  value = [],
  onChange,
  multiple = true,
  readonly = false,
  showSelectAll = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const dropdownRef = useRef(null);

  const toggleDropdown = () => {
    if (!readonly) {
      setIsOpen(!isOpen);
    }
  };

  const handleSelect = (option) => {
    if (readonly) return;

    if (multiple) {
      const updated = value.includes(option.id)
        ? value.filter((id) => id !== option.id)
        : [...value, option.id];
      onChange(updated);
    } else {
      onChange([option.id]);
      setIsOpen(false);
    }
  };

  const getSelectedNames = () => {
    const selectedOptions = options.filter((o) => value.includes(o.id));
    return multiple
      ? selectedOptions.map((o) => o.name).join(", ")
      : selectedOptions[0]?.name || "Select option";
  };

  const filteredOptions = options.filter((option) => {
    const q = search.toLowerCase();
    return (
      option.name.toLowerCase().includes(q) ||
      (option.email && option.email.toLowerCase().includes(q))
    );
  });

  const areAllSelected =
    filteredOptions.length > 0 &&
    filteredOptions.every((o) => value.includes(o.id));

  const handleSelectAll = () => {
    if (readonly) return;

    if (areAllSelected) {
      const remaining = value.filter(
        (id) => !filteredOptions.some((o) => o.id === id)
      );
      onChange(remaining);
    } else {
      const merged = Array.from(
        new Set([...value, ...filteredOptions.map((o) => o.id)])
      );
      onChange(merged);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () =>
      document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // counts (for multiple mode only)
  const selectedCount = multiple ? value.length : value.length ? 1 : 0;
  const totalCount = options.length;
  const unselectedCount = totalCount - selectedCount;

  return (
    <div className="c-input-fld__wrapper relative" ref={dropdownRef}>
      {label && <label className="c-input-label text-xs mb-2">{label}</label>}

      <div
        className={`border border-slate-400 rounded-md px-2.5 py-[7px] text-sm cursor-pointer bg-white ${
          readonly ? "cursor-not-allowed opacity-60" : ""
        }`}
        onClick={toggleDropdown}
      >
        {value.length
          ? getSelectedNames()
          : multiple
          ? "Select options"
          : "Select option"}
      </div>

      {/* counts row – only for multiple, keeps existing behaviour intact */}
      {multiple && (
        <div className="mt-1 text-[11px] text-gray-500">
          Selected: {selectedCount}{" "}
          {totalCount > 0 && `| Not selected: ${unselectedCount}`}
        </div>
      )}

      {isOpen && (
        <div className="absolute z-10 mt-1 w-full bg-white border rounded-md shadow-lg">
          <div className="flex flex-col max-h-48">
            {/* Search Bar */}
            <div className="p-2 border-b bg-white sticky top-0 z-10">
              <input
                type="text"
                placeholder="Search..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full px-2 py-1 text-sm border rounded"
              />
            </div>

            {/* Select All Option */}
            {multiple && showSelectAll && filteredOptions.length > 0 && (
              <div
                className="px-3 py-1.5 text-sm cursor-pointer hover:bg-gray-100 font-medium border-b flex items-center"
                onClick={handleSelectAll}
              >
                <input
                  type="checkbox"
                  checked={areAllSelected}
                  readOnly
                  className="mr-2"
                />
                {areAllSelected ? "Deselect All" : "Select All"}
              </div>
            )}

            {/* Scrollable Options */}
            <div className="overflow-y-auto">
              {filteredOptions.length > 0 ? (
                filteredOptions.map((option) => (
                  <div
                    key={option.id}
                    className={`px-3 py-1.5 text-sm cursor-pointer hover:bg-gray-100 flex items-center ${
                      value.includes(option.id)
                        ? "bg-gray-200 font-medium"
                        : ""
                    }`}
                    onClick={() => handleSelect(option)}
                  >
                    {multiple && (
                      <input
                        type="checkbox"
                        checked={value.includes(option.id)}
                        readOnly
                        className="mr-2 shrink-0"
                      />
                    )}
                    <div className="flex flex-col min-w-0">
                      <span className="truncate">{option.name}</span>
                      {option.email && (
                        <span className="text-[11px] text-gray-400 truncate">{option.email}</span>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="px-3 py-1.5 text-xs text-gray-500">
                  No options found
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MultiSelectDropdown;
