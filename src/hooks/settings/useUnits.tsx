"use client";

import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { MEASUREMENT_UNITS_API } from "@/api/api";
import Swal from "sweetalert2";
import { useDebouncedSearch } from "../useDebounceSearch";
import { useResource } from "../useResource";

export interface IUnitItem {
  id: number;
  name: string;
  full_name: string;
  status: "active" | "inactive";
  created_at: string;
}

export function useUnits({ hasPermission }: { hasPermission: boolean }) {
  // multiple search fields supported
  const { filters, setFilters, debouncedFilters } = useDebouncedSearch({
    name: "",
    category_id: -1,
    brand_id: -1,
    color_id: -1,
  });

  const resource = useResource<IUnitItem>(MEASUREMENT_UNITS_API, {
    perPage: 20,
    filters: debouncedFilters, // only apply AFTER debounce
    hasPermission,
    deleteConfig: {
      confirmText: "This will delete the product permanently!",
      successText: "Product deleted.",
      errorText: "Failed to delete product",
    },
  });

  return {
    ...resource,
    filters, // live (for inputs)
    setFilters, // update instantly
  };
}

export default useUnits;
