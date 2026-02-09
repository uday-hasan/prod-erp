import { INVESTMENT_TYPES_API } from "@/api/api";
import { useResource } from "@/hooks/useResource";
import { useDebouncedSearch } from "../useDebounceSearch";

export type InvestmentType = {
  id: number;
  name: string;
  status: "active" | "inactive";
  created_at: string;
  updated_at: string;
};

export function useGetInvestmentType({ hasPermission }: { hasPermission: boolean }) {
  // multiple search fields supported
  const { filters, setFilters, debouncedFilters } = useDebouncedSearch({
    name: "",
    status: "",
  });

  const resource = useResource<InvestmentType>(INVESTMENT_TYPES_API, {
    perPage: 20,
    hasPermission,
    filters: debouncedFilters, // only apply AFTER debounce
    deleteConfig: {
      confirmText: "This will delete the investment type permanently!",
      successText: "Investment Type Removed.",
      errorText: "Failed to delete investment type",
    },
  });

  return {
    ...resource,
    filters, // live (for inputs)
    setFilters, // update instantly
  };
}

