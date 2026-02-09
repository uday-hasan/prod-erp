import { INVESTMENTS_API } from "@/api/api";
import { useResource } from "@/hooks/useResource";
import { useDebouncedSearch } from "../useDebounceSearch";

export type Investment = {
  id: number;
  investment_type_id: number;
  amount: number;
  status: "active" | "inactive";
  remarks: string;
  created_at: string;
  updated_at: string;
};

type InvestmentFilters = {
  status: string;
  investment_type_id?: number | string;
};

export function useGetInvestments({ hasPermission }: { hasPermission: boolean }) {
  const { filters, setFilters, debouncedFilters } = useDebouncedSearch<InvestmentFilters>({
    status: "",
    investment_type_id: undefined,
  });

  const resource = useResource<Investment, InvestmentFilters>(INVESTMENTS_API, {
    perPage: 20,
    hasPermission,
    filters: debouncedFilters,
    deleteConfig: {
      confirmText: "This will delete the investment permanently!",
      successText: "Investment removed.",
      errorText: "Failed to delete investment",
    },
  });

  return {
    ...resource,
    filters,
    setFilters,
  };
}


