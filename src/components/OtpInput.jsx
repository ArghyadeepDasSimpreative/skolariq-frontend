// src/components/OTPInput.jsx
import React, { useEffect, useRef, useState } from "react";

/**
 * OTPInput
 * props:
 *  - number: number of boxes (default 6)
 *  - onChange: function(fullValue: string) called whenever the value changes
 *  - value: optional controlled value (string)
 *  - autoFocus: whether to focus first input on mount
 *  - className: extra wrapper className
 */
export default function OTPInput({
  number = 6,
  onChange,
  value = undefined,
  autoFocus = false,
  className = "",
}) {
  const length = Math.max(1, Number(number) || 6);
  const [values, setValues] = useState(() => Array.from({ length }, () => ""));

  const inputsRef = useRef([]);

  // sync controlled value -> local state
  useEffect(() => {
    if (typeof value === "string") {
      const arr = Array.from({ length }, (_, i) => value[i] || "");
      setValues(arr);
    }
  }, [value, length]);

  // autofocus first input
  useEffect(() => {
    if (autoFocus) {
      setTimeout(() => inputsRef.current[0]?.focus(), 50);
    }
  }, [autoFocus]);

  // notify parent on change
  const notifyChange = (next) => {
    const full = next.join("");
    if (onChange) onChange(full);
  };

  const handleSingleChange = (rawValue, idx) => {
    // keep only digits
    const digits = rawValue.replace(/\D/g, "");
    if (!digits) {
      const next = [...values];
      next[idx] = "";
      setValues(next);
      notifyChange(next);
      return;
    }

    // If user typed/pasted multiple digits into one box, distribute
    const chars = digits.split("");
    const next = [...values];

    let i = idx;
    for (const ch of chars) {
      if (i >= length) break;
      next[i] = ch;
      i++;
    }

    setValues(next);
    notifyChange(next);

    // focus next empty (or the last filled)
    const focusIndex = i < length ? i : length - 1;
    inputsRef.current[focusIndex]?.focus();
    inputsRef.current[focusIndex]?.select?.();
  };

  const handleKeyDown = (e, idx) => {
    const key = e.key;

    if (key === "Backspace") {
      e.preventDefault();
      if (values[idx]) {
        const next = [...values];
        next[idx] = "";
        setValues(next);
        notifyChange(next);
        // keep focus on current
        inputsRef.current[idx]?.focus();
      } else {
        // move to previous and clear it
        const prev = idx - 1;
        if (prev >= 0) {
          const next = [...values];
          next[prev] = "";
          setValues(next);
          notifyChange(next);
          inputsRef.current[prev]?.focus();
        }
      }
      return;
    }

    if (key === "ArrowLeft") {
      e.preventDefault();
      if (idx > 0) inputsRef.current[idx - 1]?.focus();
      return;
    }

    if (key === "ArrowRight") {
      e.preventDefault();
      if (idx < length - 1) inputsRef.current[idx + 1]?.focus();
      return;
    }

    // allow digits to be typed normally
    if (/^[0-9]$/.test(key)) {
      // Let onChange handler manage distribution — no need to intercept
      return;
    }

    // prevent other keys
    if (
      key !== "Tab" &&
      key !== "Shift" &&
      key !== "Enter" &&
      key !== "Meta" &&
      key !== "Control" &&
      key !== "Alt"
    ) {
      e.preventDefault();
    }
  };

  const handlePaste = (e, idx) => {
    e.preventDefault();
    const paste = (e.clipboardData || window.clipboardData).getData("text");
    const digits = paste.replace(/\D/g, "").slice(0, length - idx);
    if (!digits) return;
    const next = [...values];
    for (let i = 0; i < digits.length; i++) {
      next[idx + i] = digits[i];
    }
    setValues(next);
    notifyChange(next);
    const lastIndex = Math.min(idx + digits.length, length - 1);
    inputsRef.current[lastIndex]?.focus();
    inputsRef.current[lastIndex]?.select?.();
  };

  return (
    <div className={`flex items-center justify-center gap-2 ${className}`}>
      {Array.from({ length }).map((_, i) => (
        <input
          key={i}
          ref={(el) => (inputsRef.current[i] = el)}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={1}
          value={values[i] || ""}
          onChange={(e) => handleSingleChange(e.target.value, i)}
          onKeyDown={(e) => handleKeyDown(e, i)}
          onPaste={(e) => handlePaste(e, i)}
          aria-label={`OTP digit ${i + 1}`}
          className="
            w-10 h-10 md:w-12 md:h-12
            text-center text-lg md:text-xl font-semibold
            border border-gray-300 rounded-lg
            focus:outline-none focus:ring-2 focus:ring-blue-500
            placeholder-gray-300
            transition
          "
        />
      ))}
    </div>
  );
}
