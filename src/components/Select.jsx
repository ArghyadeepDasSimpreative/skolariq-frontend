// import Select from "react-select";

// const CustomSelect = ({
//   data,
//   config,
//   label,
//   onSelect,
//   value,
//   defaultValue,
//   width = "300px",
//   isMulti = false,
//   theme = "light", // "light" | "dark"
// }) => {
//   const options = data.map((item) => ({
//     value: item[config.key],
//     label: item[config.label],
//   }));

//   let selectedOption;

//   if (isMulti) {
//     if (value && Array.isArray(value)) {
//       selectedOption = value.map((v) =>
//         options.find((opt) => opt.value === v.value)
//       );
//     } else if (defaultValue && Array.isArray(defaultValue)) {
//       selectedOption = defaultValue.map((v) =>
//         options.find((opt) => opt.value === v.value)
//       );
//     } else {
//       selectedOption = [];
//     }
//   } else {
//     selectedOption = value
//       ? options.find((opt) => opt.value === value.value)
//       : defaultValue
//       ? options.find((opt) => opt.value === defaultValue.value)
//       : null;
//   }

//   const isDark = theme === "dark";

//   return (
//     <div className="max-w-[600px]" style={{ width }}>
//       {label && (
//         <label
//           className={`block font-medium mb-3 text-sm ${
//             isDark ? "text-white" : "text-gray-700"
//           }`}
//         >
//           {label}
//         </label>
//       )}
//       <Select
//         value={selectedOption}
//         options={options}
//         onChange={onSelect}
//         isMulti={isMulti}
//         className="w-full text-sm"
//         classNames={{
//           control: ({ isFocused }) =>
//             [
//               "rounded-md px-2 min-h-[20px] text-sm",
//               isDark
//                 ? "bg-gray-800 border border-white text-white"
//                 : "bg-white border border-gray-300 text-gray-900",
//               isFocused ? "ring-1 ring-offset-0 ring-blue-500" : "",
//             ].join(" "),
//           menu: () =>
//             isDark
//               ? "bg-gray-900 text-white shadow-lg rounded-md text-sm"
//               : "bg-white text-gray-900 shadow-lg rounded-md text-sm",
//           option: ({ isFocused, isSelected }) =>
//             [
//               "px-2 py-1 cursor-pointer text-sm",
//               isDark
//                 ? isSelected
//                   ? "bg-blue-600 text-white"
//                   : isFocused
//                   ? "bg-gray-700 text-white"
//                   : "bg-gray-900 text-white"
//                 : isSelected
//                 ? "bg-blue-100 text-gray-900"
//                 : isFocused
//                 ? "bg-gray-100 text-gray-900"
//                 : "bg-white text-gray-900",
//             ].join(" "),
//           singleValue: () => (isDark ? "text-white" : "text-gray-900"),
//           multiValue: () =>
//             isDark ? "bg-gray-700 text-white" : "bg-gray-100 text-gray-900",
//           multiValueLabel: () => (isDark ? "text-white" : "text-gray-900"),
//           multiValueRemove: () =>
//             isDark
//               ? "text-white hover:bg-gray-600 hover:text-white"
//               : "text-gray-600 hover:bg-gray-200 hover:text-gray-900",
//         }}
//         styles={{
//           menuPortal: (base) => ({ ...base, zIndex: 9999 }),
//           // dark menu wrapper
//           menu: (base) =>
//             isDark
//               ? {
//                   ...base,
//                   zIndex: 9999,
//                   backgroundColor: "#050816",
//                   color: "#ffffff",
//                 }
//               : { ...base, zIndex: 9999 },
//           // dark scrollable list
//           menuList: (base) =>
//             isDark
//               ? {
//                   ...base,
//                   backgroundColor: "#050816",
//                   color: "#ffffff",
//                 }
//               : base,
//           // ensure dark control even with inline styles
//           control: (base) =>
//             isDark
//               ? {
//                   ...base,
//                   backgroundColor: "#1f2933",
//                   borderColor: "#ffffff",
//                   color: "#ffffff",
//                 }
//               : base,
//           input: (base) =>
//             isDark
//               ? { ...base, color: "#ffffff" }
//               : base,
//           placeholder: (base) =>
//             isDark
//               ? { ...base, color: "#9ca3af" }
//               : base,
//           singleValue: (base) =>
//             isDark
//               ? { ...base, color: "#ffffff" }
//               : base,
//         }}
//         menuPortalTarget={document.body}
//       />
//     </div>
//   );
// };

// export default CustomSelect;

import { use, useEffect } from "react";
import Select from "react-select";

const CustomSelect = ({
  data,
  config,
  label,
  onSelect,
  value,
  defaultValue,
  width = "300px",
  isMulti = false,
  theme = "light", // "light" | "dark"
  size = "default", // "default" | "small" | "very-small"
}) => {
  // useEffect(() => {
  //   console.log("value is ", value);
  // }, [value]);

  const options = data.map((item) => ({
    value: item[config.key],
    label: item[config.label],
  }));

  let selectedOption;

  if (isMulti) {
    if (value && Array.isArray(value)) {
      selectedOption = value
        .map((v) => options.find((opt) => opt.value === v.value))
        .filter(Boolean);
    } else if (defaultValue && Array.isArray(defaultValue)) {
      selectedOption = defaultValue
        .map((v) => options.find((opt) => opt.value === v.value))
        .filter(Boolean);
    } else {
      selectedOption = [];
    }
  } else {
    selectedOption = value
      ? options.find((opt) => opt.value === value.value)
      : defaultValue
      ? options.find((opt) => opt.value === defaultValue.value)
      : null;
  }

  const isDark = theme === "dark";

  const isVerySmall = size === "very-small";
  const isSmall = size === "small";

  // Label class aligned with InputField
  const labelClass = isVerySmall
    ? "block text-[10px] font-medium text-gray-700 mb-1"
    : isSmall
    ? "block text-[11px] font-medium text-gray-700 mb-1.5"
    : "block text-xs sm:text-sm font-medium text-gray-700 mb-2";

  // Control typography + height (match InputField padding logic)
  const controlBaseText =
    isVerySmall ? "text-[11px]" : isSmall ? "text-[12px]" : "text-xs sm:text-sm";

  const controlPadding =
    size === "default" ? "min-h-[38px]" : "min-h-[38px]"; // uniform height

  const containerBorderClass = "border-[#D5D7DA]";

  return (
    <div className="w-full max-w-[600px]">
      {label && (
        <label
          className={`${labelClass} ${isDark ? "text-white" : "text-gray-700"}`}
        >
          {label}
        </label>
      )}
      <Select
        value={selectedOption}
        options={options}
        onChange={onSelect}
        isMulti={isMulti}
        className="w-full"
        classNames={{
          control: ({ isFocused }) =>
            [
              "rounded-md px-2",
              controlPadding,
              controlBaseText,
              isDark
                ? "bg-gray-800 border border-white text-white"
                : `bg-white border ${containerBorderClass} text-gray-900`,
              isFocused ? "ring-1 ring-offset-0 ring-blue-500" : "",
            ].join(" "),
          menu: () =>
            isDark
              ? "bg-gray-900 text-white shadow-lg rounded-md text-xs sm:text-sm"
              : "bg-white text-gray-900 shadow-lg rounded-md text-xs sm:text-sm",
          option: ({ isFocused, isSelected }) =>
            [
              "px-2 py-1 cursor-pointer",
              controlBaseText,
              isDark
                ? isSelected
                  ? "bg-blue-600 text-white"
                  : isFocused
                  ? "bg-gray-700 text-white"
                  : "bg-gray-900 text-white"
                : isSelected
                ? "bg-blue-100 text-gray-900"
                : isFocused
                ? "bg-gray-100 text-gray-900"
                : "bg-white text-gray-900",
            ].join(" "),
          singleValue: () =>
            isDark ? "text-white" : "text-gray-900",
          multiValue: () =>
            isDark ? "bg-gray-700 text-white" : "bg-gray-100 text-gray-900",
          multiValueLabel: () =>
            isDark ? "text-white" : "text-gray-900",
          multiValueRemove: () =>
            isDark
              ? "text-white hover:bg-gray-600 hover:text-white"
              : "text-gray-600 hover:bg-gray-200 hover:text-gray-900",
          placeholder: () =>
            isDark ? "text-gray-400" : "text-gray-500",
          input: () => (isDark ? "text-white" : "text-gray-900"),
        }}
        styles={{
          menuPortal: (base) => ({ ...base, zIndex: 9999 }),
          menu: (base) =>
            isDark
              ? {
                  ...base,
                  zIndex: 9999,
                  backgroundColor: "#050816",
                  color: "#ffffff",
                }
              : { ...base, zIndex: 9999 },
          menuList: (base) =>
            isDark
              ? {
                  ...base,
                  backgroundColor: "#050816",
                  color: "#ffffff",
                }
              : base,
          control: (base) =>
            isDark
              ? {
                  ...base,
                  backgroundColor: "#1f2933",
                  borderColor: "#ffffff",
                  color: "#ffffff",
                  minHeight: 38,
                }
              : {
                  ...base,
                  borderColor: "#D5D7DA",
                  minHeight: 38,
                },
          input: (base) =>
            isDark ? { ...base, color: "#ffffff" } : base,
          placeholder: (base) =>
            isDark
              ? { ...base, color: "#9ca3af" }
              : { ...base, color: "#6b7280" },
          singleValue: (base) =>
            isDark
              ? { ...base, color: "#ffffff" }
              : { ...base, color: "#111827" },
        }}
        menuPortalTarget={document.body}
      />
    </div>
  );
};

export default CustomSelect;
