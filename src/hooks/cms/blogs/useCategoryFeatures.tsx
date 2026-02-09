"use client";
import { CATEGORY_FEATURE_API } from "@/api/api";
import { useDebouncedSearch } from "@/hooks/useDebounceSearch";
import { useResource } from "@/hooks/useResource";

export interface CategoryFeaturesItem {
  id?: number;
  category_id: number;
  title: string;
  short_description: string;
  description: string;
  image: File | string;
  file_type: "file" | "url";
  created_at?: string;
  updated_at?: string;
  category: {
    id: number;
    name: string;
  };
}

export function useCmsFeaturedCategory({
  hasPermission,
}: {
  hasPermission: boolean;
}) {
  // multiple search fields supported
  const { filters, setFilters, debouncedFilters } = useDebouncedSearch({
    name: "",
  });

  const resource = useResource<CategoryFeaturesItem>(CATEGORY_FEATURE_API, {
    perPage: 20,
    filters: debouncedFilters, // only apply AFTER debounce
    hasPermission,
    deleteConfig: {
      confirmText: "This will delete the category feature permanently!",
      successText: "Category feature deleted.",
      errorText: "Failed to delete category feature",
    },
  });

  return {
    ...resource,
    filters, // live (for inputs)
    setFilters, // update instantly
  };
}
