"use client";
import { TESTIMONIAL_API } from "@/api/api";
import { useDebouncedSearch } from "@/hooks/useDebounceSearch";
import { useResource } from "@/hooks/useResource";

export interface CmsTestimonial {
  id: number;
  name: string;
  designation: string;
  comment?: string;
  avatar: File | string;
  company_name?: string;
  status: "active" | "inactive";
  created_at?: string;
  updated_at?: string;
}

export function useCmsTestimonials({
  hasPermission,
}: {
  hasPermission: boolean;
}) {
  // multiple search fields supported
  const { filters, setFilters, debouncedFilters } = useDebouncedSearch({
    name: "",
  });

  const resource = useResource<CmsTestimonial>(TESTIMONIAL_API, {
    perPage: 20,
    filters: debouncedFilters, // only apply AFTER debounce
    hasPermission,
    deleteConfig: {
      confirmText: "This will delete the testimonial permanently!",
      successText: "Testimonial deleted.",
      errorText: "Failed to delete testimonial",
    },
  });

  return {
    ...resource,
    filters, // live (for inputs)
    setFilters, // update instantly
  };
}
