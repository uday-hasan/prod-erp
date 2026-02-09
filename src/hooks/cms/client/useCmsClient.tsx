"use client";
import { CLIENT_API } from "@/api/api";
import { useDebouncedSearch } from "@/hooks/useDebounceSearch";
import { useResource } from "@/hooks/useResource";

export interface CmsClientInterface {
  id?: number;
  client_name: string;
  client_logo: string | File;
  website_url: string;
  status: "active" | "inactive";
  created_at?: string;
  updated_at?: string;
}

export function useCmsClient({ hasPermission }: { hasPermission: boolean }) {
  // multiple search fields supported
  const { filters, setFilters, debouncedFilters } = useDebouncedSearch({
    name: "",
    client_name: "",
  });

  const resource = useResource<CmsClientInterface>(CLIENT_API, {
    perPage: 20,
    filters: debouncedFilters, // only apply AFTER debounce
    hasPermission,
    deleteConfig: {
      confirmText: "This will delete the client permanently!",
      successText: "Client deleted.",
      errorText: "Failed to delete client",
    },
  });

  return {
    ...resource,
    filters, // live (for inputs)
    setFilters, // update instantly
  };
}
