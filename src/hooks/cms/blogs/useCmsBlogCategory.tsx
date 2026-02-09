"use client";
import { BLOG_CATEGORY_API } from "@/api/api";
import { useDebouncedSearch } from "@/hooks/useDebounceSearch";
import { useResource } from "@/hooks/useResource";

export interface CmsBlogCategoryItem {
  id: number;
  name: string;
  image: string;
  status: "active" | "inactive";
  created_at?: string;
  updated_at?: string;
}

export function useCmsBlogCategory({
  hasPermission,
}: {
  hasPermission: boolean;
}) {
  // multiple search fields supported
  const { filters, setFilters, debouncedFilters } = useDebouncedSearch({
    name: "",
  });

  const resource = useResource<CmsBlogCategoryItem>(BLOG_CATEGORY_API, {
    perPage: 20,
    filters: debouncedFilters, // only apply AFTER debounce
    hasPermission,
    deleteConfig: {
      confirmText: "This will delete the category permanently!",
      successText: "Category deleted.",
      errorText: "Failed to delete category",
    },
  });

  return {
    ...resource,
    filters, // live (for inputs)
    setFilters, // update instantly
  };
}
