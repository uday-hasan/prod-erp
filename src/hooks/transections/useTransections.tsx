import { useResource } from "@/hooks/useResource";
import { useDebouncedSearch } from "../useDebounceSearch";
import { TRANSACTIONS_API } from "@/api/api";

export interface TransactionOrder {
  id: number;
  order_number: string;
  total: number | null;
}

export interface TransactionCustomer {
  id: number;
  name: string;
  email: string;
  phone: string;
}

export interface Transaction {
  id: number;
  transactionId: string;
  amount: number;
  type: "payIn" | "payOut";
  remarks: string;
  status: "paid" | "pending" | "failed";
  created_at: string;
  updated_at: string;
  order: TransactionOrder;
  customer: TransactionCustomer;
}

export function useTransactions({ hasPermission }: { hasPermission: boolean }) {
  // multiple search fields supported
  const { filters, setFilters, debouncedFilters } = useDebouncedSearch({
    transactionId: "",
    type: "",
    status: "",
    customer_id: -1,
    order_id: -1,
  });

  const resource = useResource<Transaction>(TRANSACTIONS_API, {
    perPage: 20,
    hasPermission,
    filters: debouncedFilters, // only apply AFTER debounce
    deleteConfig: {
      confirmText: "This will delete the transaction permanently!",
      successText: "Transaction deleted.",
      errorText: "Failed to delete transaction",
    },
  });

  return {
    ...resource,
    filters, // live (for inputs)
    setFilters, // update instantly
  };
}
