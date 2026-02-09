"use client";
import { FAQS_API } from "@/api/api";
import { useDebouncedSearch } from "@/hooks/useDebounceSearch";
import { useResource } from "@/hooks/useResource";

export interface CmsBlogFaq {
  id: number;
  question: string;
  answer: string;
  status: "active" | "inactive";
  created_at?: string;
  updated_at?: string;
}

export function useCmsFaq({ hasPermission }: { hasPermission: boolean }) {
  // multiple search fields supported
  const { filters, setFilters, debouncedFilters } = useDebouncedSearch({
    name: "",
  });

  const resource = useResource<CmsBlogFaq>(FAQS_API, {
    perPage: 20,
    filters: debouncedFilters, // only apply AFTER debounce
    hasPermission,
    deleteConfig: {
      confirmText: "This will delete the faq permanently!",
      successText: "FAQ deleted.",
      errorText: "Failed to delete FAQ",
    },
  });

  return {
    ...resource,
    filters, // live (for inputs)
    setFilters, // update instantly
  };
}
