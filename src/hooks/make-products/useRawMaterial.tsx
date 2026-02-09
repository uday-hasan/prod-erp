import { RAW_MATERIALS_API } from "@/api/api";

import Swal from "sweetalert2";
import { useDebouncedSearch } from "../useDebounceSearch";
import { useResource } from "../useResource";

export interface IRawMaterial {
  id: number;
  name: string;
  image: File | string;
  type: "material" | "external";
  sub_type: string | null;
  description: string;
  status: "active" | "inactive";
  created_at: string;
  updated_at: string;
}

// Hook
export function useRawMaterial({ hasPermission }: { hasPermission: boolean }) {
  // multiple search fields supported
  const { filters, setFilters, debouncedFilters } = useDebouncedSearch({
    name: "",
    type: "",
    sub_type: "",
  });

  const resource = useResource<IRawMaterial>(RAW_MATERIALS_API, {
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
