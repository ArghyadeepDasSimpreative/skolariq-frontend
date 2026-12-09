import { useState } from "react";
import { FaEye, FaEyeSlash, FaRegCopy } from "react-icons/fa";
import { toast } from "react-toastify";

const InputField = ({
  name,
  type = "text",
  label = "",
  placeholder = "",
  leftIcon = null,   // NEW: left icon
  icon = null,       // BACKWARD COMPAT: right icon
  prefix = null,
  value,
  onChange,
  isTextarea = false,
  readOnly = false,
  error,
  size = "default", // "default" | "small" | "very-small"
}) => {
  const [showPassword, setShowPassword] = useState(false);

  const inputType = type === "password" && showPassword ? "text" : type;

  const getMinDateTime = () => {
    const now = new Date();
    const offset = now.getTimezoneOffset();
    const localDateTime = new Date(now.getTime() - offset * 60000)
      .toISOString()
      .slice(0, 16);
    return localDateTime;
  };

  const handleCopy = () => {
    if (!value) return;
    navigator.clipboard
      .writeText(value)
      .then(() => toast.success("Copied to clipboard!"))
      .catch(() => toast.error("Failed to copy."));
  };

  const isVerySmall = size === "very-small";
  const isSmall = size === "small";

  // Label
  const labelClass = isVerySmall
    ? "block text-[10px] font-medium text-gray-700 mb-1"
    : isSmall
      ? "block text-[11px] font-medium text-gray-700 mb-1.5"
      : "block text-xs sm:text-sm font-medium text-gray-700 mb-2";

  // Prefix
  const prefixClass = isVerySmall
    ? "inline-flex items-center px-2 bg-gray-200 text-[10px] text-gray-700 select-none border-r border-[#D5D7DA] flex-shrink-0"
    : isSmall
      ? "inline-flex items-center px-2.5 bg-gray-200 text-[11px] text-gray-700 select-none border-r border-[#D5D7DA] flex-shrink-0"
      : "inline-flex items-center px-2 sm:px-3 bg-gray-200 text-xs sm:text-sm text-gray-700 select-none border-r border-[#D5D7DA] flex-shrink-0";

  // Side icon wrappers
  const sideIconWrapperClass = isVerySmall
    ? "inline-flex items-center px-2 flex-shrink-0"
    : isSmall
      ? "inline-flex items-center px-2.5 flex-shrink-0"
      : "inline-flex items-center px-2 sm:px-3 flex-shrink-0";

  // Bigger & deeper color icons
  const sideIconColorClass = "text-[#6B7280]"; // gray-500
  const sideIconSizeClass = isVerySmall
    ? "text-base"
    : isSmall
      ? "text-[17px]"
      : "text-lg";

  // Input padding
  const inputPadding =
    size === "default" ? "px-2 sm:px-3 py-2" : "px-2.5 py-2";

  // Text size
  const inputTextSize = isVerySmall
    ? "text-[11px]"
    : isSmall
      ? "text-[12px]"
      : "text-xs sm:text-sm";

  // Password toggle
  const toggleBtnClass = isVerySmall
    ? "inline-flex items-center px-2 text-[#6B7280] hover:text-gray-700 flex-shrink-0"
    : isSmall
      ? "inline-flex items-center px-2.5 text-[#6B7280] hover:text-gray-700 flex-shrink-0"
      : "inline-flex items-center px-2 sm:px-3 text-[#6B7280] hover:text-gray-700 flex-shrink-0";

  // Copy button
  const copyBtnClass = isVerySmall
    ? "inline-flex items-center px-2 text-[#6B7280] hover:text-gray-700 cursor-pointer border-l border-[#D5D7DA] flex-shrink-0"
    : isSmall
      ? "inline-flex items-center px-2.5 text-[#6B7280] hover:text-gray-700 cursor-pointer border-l border-[#D5D7DA] flex-shrink-0"
      : "inline-flex items-center px-2 sm:px-3 text-[#6B7280] hover:text-gray-700 cursor-pointer border-l border-[#D5D7DA] flex-shrink-0";

  const actionIconSizeClass = sideIconSizeClass;

  // Error text
  const errorTextClass = isVerySmall
    ? "text-red-600 text-[10px] mt-1"
    : isSmall
      ? "text-red-600 text-[11px] mt-1.5"
      : "text-red-600 text-xs mt-2";

  // Border / background
  const containerBorderClass = error ? "border-red-500" : "border-[#D5D7DA]";
  const containerBgClass = error ? "bg-red-50" : "bg-white";
  const inputBgClass = error
    ? "bg-red-50"
    : readOnly || type === "copy"
      ? "bg-gray-100"
      : "bg-white";

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={name} className={labelClass}>
          {label}
        </label>
      )}

      <div
        className={`
          flex items-stretch w-full
          border rounded-md overflow-hidden
          ${containerBorderClass} ${containerBgClass}
        `}
      >
        {prefix && <span className={prefixClass}>{prefix}</span>}

        {/* LEFT ICON (separate prop) */}
        {leftIcon && type !== "copy" && (
          <span className={`${sideIconWrapperClass} ${sideIconColorClass}`}>
            <span className={sideIconSizeClass}>{leftIcon}</span>
          </span>
        )}

        {!isTextarea ? (
          <input
            id={name}
            name={name}
            type={inputType !== "copy" ? inputType : "text"}
            placeholder={placeholder}
            value={value}
            onChange={onChange}
            readOnly={readOnly || type === "copy"}
            autoComplete="off"
            min={inputType === "datetime-local" ? getMinDateTime() : undefined}
            className={`
              flex-1 min-w-0
              ${inputPadding}
              ${inputTextSize}
              placeholder-black text-black
              outline-none ${inputBgClass}
            `}
          />
        ) : (
          <textarea
            id={name}
            name={name}
            placeholder={placeholder}
            value={value}
            onChange={onChange}
            readOnly={readOnly}
            rows={4}
            className={`
              flex-1 min-w-0
              ${inputPadding}
              ${inputTextSize}
              placeholder-black text-black
              outline-none ${inputBgClass} resize-none
            `}
          />
        )}

        {/* RIGHT SIDE: password / copy / RIGHT ICON (icon prop) */}
        {type === "password" ? (
          <button
            type="button"
            onClick={() => setShowPassword((s) => !s)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className={toggleBtnClass}
          >
            <span className={actionIconSizeClass}>
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </span>
          </button>
        ) : type === "copy" ? (
          <button
            type="button"
            onClick={handleCopy}
            aria-label="Copy to clipboard"
            className={copyBtnClass}
          >
            <span className={actionIconSizeClass}>
              <FaRegCopy />
            </span>
          </button>
        ) : icon ? (
          <span className={`${sideIconWrapperClass} ${sideIconColorClass}`}>
            <span className={sideIconSizeClass}>{icon}</span>
          </span>
        ) : null}
      </div>

      {error && <p className={errorTextClass}>{error}</p>}
    </div>
  );
};

export default InputField;
