import { COMPANY_EXPENSES_API } from "@/api/api";
import { useResource } from "@/hooks/useResource";
import { useDebouncedSearch } from "../useDebounceSearch";

//   For creator and approver
export interface Person {
  id: number;
  name: string;
  email: string;
}

export type Expense = {
  id: number;
  name: string;
  slug: string;
};
export interface ExpenseItem {
  id: number;
  expense_date: string; // ISO date string
  expense_type: Expense;
  amount: number;
  invoice_number: string;
  description: string;
  status: "paid" | "pending";
  employee: Person | null;
  creator: Person;
  approver: Person | null;
  attachment: string | null;
  created_at: string;
  updated_at: string;
}

export function useExpenses({ hasPermission }: { hasPermission: boolean }) {
  const now = new Date();

  const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const lastDayOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

  const formatLocalDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const { filters, setFilters, debouncedFilters } = useDebouncedSearch({
    q: "",
    start_date: formatLocalDate(firstDayOfMonth),
    end_date: formatLocalDate(lastDayOfMonth),
    expense_type_id: "",
  });

  const resource = useResource<ExpenseItem>(COMPANY_EXPENSES_API, {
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
