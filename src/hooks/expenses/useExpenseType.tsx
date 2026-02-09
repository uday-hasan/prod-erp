import { EXPENSE_TYPES_API } from "@/api/api";
import { useResource } from "@/hooks/useResource";
import { useDebouncedSearch } from "../useDebounceSearch";

export type ExpenseType = {
  id: number;
  name: string;
  status: "active" | "inactive";
  slug: string;
  created_at: string;
  updated_at: string;
};
export function useExpenseType({ hasPermission }: { hasPermission: boolean }) {
  // multiple search fields supported
  const { filters, setFilters, debouncedFilters } = useDebouncedSearch({
    name: "",
  });

  const resource = useResource<ExpenseType>(EXPENSE_TYPES_API, {
    perPage: 20,
    hasPermission,
    filters: debouncedFilters, // only apply AFTER debounce
    deleteConfig: {
      confirmText: "This will delete the expense permanently!",
      successText: "Expense Removed.",
      errorText: "Failed to delete expense",
    },
  });

  return {
    ...resource,
    filters, // live (for inputs)
    setFilters, // update instantly
  };
}
