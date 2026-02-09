"use client";
import React, { useState } from "react";

const CustomInput = ({
  name = "",
  value = "",
  onChange = (e: React.ChangeEvent<HTMLInputElement>) => {},
  placeholder = "",
  type = "text",
  label = "",
  error = "",
  disabled = false,
  required = false,
  className = "",
  min = 0,
}) => {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <div className="w-full max-w-">
      {label && (
        <label
          htmlFor={name}
          className="block text-sm font-medium text-orange-900 mb-2"
        >
          {label}
          {required && <span className="text-orange-600 ml-1">*</span>}
        </label>
      )}

      <div className="relative">
        <input
          // autoFocus={isFocused}
          id={name}
          name={name}
          type={type}
          value={value}
          min={min}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          tabIndex={0}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          className={`
            w-full px-4 py-2 
            bg-orange-50/25 
            border-2 rounded-lg
            text-orange-900 
            transition-all duration-200
            focus:outline-none ${className}
            disabled:opacity-50 disabled:cursor-not-allowed
            placeholder:text-orange-900/50
            hover:ring-4 hover:ring-orange-200/50
            ${
              isFocused
                ? "border-orange-500"
                : error
                ? "border-red-400"
                : "border-orange-300 hover:border-orange-400"
            }
          `}
        />

        {/* {isFocused && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse" />
          </div>
        )} */}

        <div className="absolute right-3 top-1/2 -translate-y-1/2">
          <div
            className={`w-2 h-2 bg-orange-500 rounded-full transition-opacity duration-200 ${
              isFocused ? "opacity-100 animate-pulse" : "opacity-0"
            }`}
          />
        </div>
      </div>

      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
};

export default CustomInput;
