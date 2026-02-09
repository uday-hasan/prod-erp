"use client";
import { CATEGORY_API } from "@/api/api";
import { useDebouncedSearch } from "../useDebounceSearch";
import { useResource } from "../useResource";
export type CategoryIconType = "none" | "image" | "emoji";

export interface CategoryItem {
  id: number;
  name: string;
  slug: string;
  icon_type: CategoryIconType;
  icon?: File | string;
  emoji?: string;
  imageFileName?: string;
}

export function useInventoryCategory({
  hasPermission,
}: {
  hasPermission: boolean;
}) {
  // multiple search fields supported
  const { filters, setFilters, debouncedFilters } = useDebouncedSearch({
    name: "",
  });

  const resource = useResource<CategoryItem>(CATEGORY_API, {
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
