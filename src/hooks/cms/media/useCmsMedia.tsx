"use client";
import { GALLERY_API } from "@/api/api";
import { useDebouncedSearch } from "@/hooks/useDebounceSearch";
import { useResource } from "@/hooks/useResource";

export interface CmsMedia {
  id: number;
  title: string;
  type: "image" | "video";
  file_type: "file" | "url";
  image: File | string;
  photo_gallery?: File[] | string[];
  created_at?: string;
  updated_at?: string;
}

export function useCmsMedia({ hasPermission }: { hasPermission: boolean }) {
  // multiple search fields supported
  const { filters, setFilters, debouncedFilters } = useDebouncedSearch({
    title: "",
  });

  const resource = useResource<CmsMedia>(GALLERY_API, {
    perPage: 20,
    filters: debouncedFilters, // only apply AFTER debounce
    hasPermission,
    deleteConfig: {
      confirmText: "This will delete the this media permanently!",
      successText: "Media deleted.",
      errorText: "Failed to delete media",
    },
  });

  return {
    ...resource,
    filters, // live (for inputs)
    setFilters, // update instantly
  };
}
