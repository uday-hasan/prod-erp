"use client";
import { COLOR_API } from "@/api/api";
import { useResource } from "../useResource";
import { useDebouncedSearch } from "../useDebounceSearch";

export interface IColor {
  id: number;
  name: string;
  icon: File | null | string;
}
export function useColors({ hasPermission }: { hasPermission: boolean }) {
  // multiple search fields supported
  const { filters, setFilters, debouncedFilters } = useDebouncedSearch({
    name: "",
  });

  const resource = useResource<IColor>(COLOR_API, {
    perPage: 20,
    filters: debouncedFilters, // only apply AFTER debounce
    hasPermission,
    deleteConfig: {
      confirmText: "This will delete the color permanently!",
      successText: "Color deleted.",
      errorText: "Failed to delete color",
    },
  });

  return {
    ...resource,
    filters, // live (for inputs)
    setFilters, // update instantly
  };
}
