"use client";
import { MEMBER_API } from "@/api/api";
import { useDebouncedSearch } from "@/hooks/useDebounceSearch";
import { useResource } from "@/hooks/useResource";

export interface CmsMemberInterface {
  id?: number;
  name: string;
  designation: string;
  profile: string | File;
  social_media: {
    facebook: string;
    twitter: string;
    linkedin: string;
    instagram: string;
  };
  status: "active" | "inactive";
  created_at?: string;
  updated_at?: string;
}

export function useCmsMembers({ hasPermission }: { hasPermission: boolean }) {
  // multiple search fields supported
  const { filters, setFilters, debouncedFilters } = useDebouncedSearch({
    name: "",
  });

  const resource = useResource<CmsMemberInterface>(MEMBER_API, {
    perPage: 20,
    filters: debouncedFilters, // only apply AFTER debounce
    hasPermission,
    deleteConfig: {
      confirmText: "This will delete the member permanently!",
      successText: "Member deleted.",
      errorText: "Failed to delete member",
    },
  });

  return {
    ...resource,
    filters, // live (for inputs)
    setFilters, // update instantly
  };
}
