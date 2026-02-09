"use client";
import React, { useState } from "react";
import CustomInput from "./CustomInput";
import CustomBasicSelect from "./CustomBasicSelect";
import { usePathname } from "next/navigation";

interface DateFilterProps {
  filters: any;
  setFilters: (v: any) => void;
  mode?: "start-end" | "from-to";
  showAll?: boolean;
}

export default function DateFilter({
  filters,
  setFilters,
  mode = "start-end",
  showAll = false,
}: DateFilterProps) {
  const [period, setPeriod] = useState("this_month");
  const [useCustomDate, setUseCustomDate] = useState(false);
  const [error, setError] = useState("");
  // Temporary state for custom dates (not applied until "Apply" is clicked)
  const [tempStartDate, setTempStartDate] = useState("");
  const [tempEndDate, setTempEndDate] = useState("");

  const startKey = mode === "start-end" ? "start_date" : "start_date";
  const endKey = mode === "start-end" ? "end_date" : "end_date";
  const pathname = usePathname();
  const fmt = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  };

  // Validation for custom date range (365 days max, end >= start)
  const validateCustomDateRange = (start: string, end: string): boolean => {
    if (!start || !end) {
      setError("Both start and end dates are required.");
      return false;
    }

    const s = new Date(start);
    const e = new Date(end);
    const diff = (e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24);

    if (diff < 0) {
      setError("End date cannot be earlier than start date.");
      return false;
    }

    if (diff > 365) {
      setError("Date range cannot exceed 365 days.");
      return false;
    }

    setError("");
    return true;
  };

  // Handle Apply button click for custom date range
  const handleApplyCustomDate = () => {
    const isValid = validateCustomDateRange(tempStartDate, tempEndDate);

    if (isValid) {
      setFilters({
        ...filters,
        [startKey]: tempStartDate,
        [endKey]: tempEndDate,
      });
    }
  };

  const handlePeriodSelect = (val: string) => {
    setPeriod(val);
    setError("");

    const today = new Date();
    let start = "";
    let end = "";

    switch (val) {
      case "today":
        start = end = fmt(today);
        break;

      case "yesterday": {
        const y = new Date(today);
        y.setDate(today.getDate() - 1);
        start = end = fmt(y);
        break;
      }

      case "last_7_days": {
        const s7 = new Date(today);
        s7.setDate(today.getDate() - 6);
        start = fmt(s7);
        end = fmt(today);
        break;
      }

      case "this_month": {
        start = fmt(new Date(today.getFullYear(), today.getMonth(), 1));
        const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);
        end = fmt(lastDay);
        break;
      }

      case "custom":
        setUseCustomDate(true);
        setTempStartDate(filters[startKey] ?? "");
        setTempEndDate(filters[endKey] ?? "");
        return;

      case "all":
        setUseCustomDate(false);
        if (pathname === "/invoice/list") {
          const firstDayOfYear = fmt(new Date(today.getFullYear(), 0, 1));
          const todayFormatted = fmt(today);
          setFilters((prev: any) => ({
            ...prev,
            start_date: firstDayOfYear,
            end_date: todayFormatted,
          }));
        } else {
          setFilters((prev: any) => ({
            ...prev,
            start_date: undefined,
            end_date: undefined,
            all: 1,
          }));
        }

        return;

      default:
        return;
    }

    // ✅ NORMAL DATE FILTERS
    setUseCustomDate(false);
    setFilters((prev: any) => ({
      ...prev,
      start_date: start,
      end_date: end,
      all: 0,
    }));
  };

  const periodData = [
    { value: "today", label: "Today" },
    { value: "yesterday", label: "Yesterday" },
    { value: "last_7_days", label: "Last 7 Days" },
    { value: "this_month", label: "This Month" },
    { value: "custom", label: "Custom" },
  ];
  return (
    <div className="flex gap-3">
      {useCustomDate && (
        <div className="min-w-[400px]">
          <label className="block text-sm font-medium text-gray-700">
            Custom Date Range
          </label>

          <div className="flex gap-2 items-start">
            {/* Start date */}
            <CustomInput
              type="date"
              value={tempStartDate}
              onChange={(e) => {
                setTempStartDate(e.target.value);
                setError(""); // Clear error on change
              }}
            />

            {/* End date */}
            <CustomInput
              type="date"
              value={tempEndDate}
              onChange={(e) => {
                setTempEndDate(e.target.value);
                setError(""); // Clear error on change
              }}
            />

            {/* Apply Button */}
            <button
              onClick={handleApplyCustomDate}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium whitespace-nowrap"
            >
              Apply
            </button>
          </div>

          {/* Inline Error Message */}
          {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
        </div>
      )}

      <div className="min-w-[200px] flex flex-col justify-between">
        <label className="block text-sm font-medium text-gray-700">
          Select Date
        </label>
        <CustomBasicSelect
          className="py-5 mt-2"
          value={period}
          onChange={(e) => handlePeriodSelect(e)}
          data={
            showAll
              ? [...periodData, { value: "all", label: "All" }]
              : periodData
          }
        />
      </div>
    </div>
  );
}
