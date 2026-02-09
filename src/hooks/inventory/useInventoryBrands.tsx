"use client";
import { BRAND_API } from "@/api/api";
import { useDebouncedSearch } from "../useDebounceSearch";
import { useResource } from "../useResource";

export interface IBrand {
  id: number;
  name: string;
  image: string | null;
  status: "active" | "inactive";
  created_at: string;
  updated_at: string;
}
export function useBrands({ hasPermission }: { hasPermission: boolean }) {
  // multiple search fields supported
  const { filters, setFilters, debouncedFilters } = useDebouncedSearch({
    name: "",
    category_id: -1,
    brand_id: -1,
    color_id: -1,
  });

  const resource = useResource<IBrand>(BRAND_API, {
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
