"use client";

export interface ICustomerAddress {
  id: number;
  customer_id: number;
  name: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  postal_code: string;
  created_at: string;
  updated_at: string;
}

export interface ICustomer {
  id: number;
  name: string;
  email: string;
  phone: string;
  gender: "male" | "female" | "other"; // restrict to known values
  profile_photo: string | File;
  date_of_birth: string; // ISO date (e.g., "1997-10-10")
  company_name: string;
  address: string;
  city: string;
  state: string;
  postal_code: string | null;
  type: "industrial" | "retailer" | "wholesaler" | "dealer"; // extendable
  status: "active" | "inactive"; // extendable
  created_at: string; // timestamp string
  updated_at: string; // timestamp string
  // Sales data fields
  total_grand_total?: number;
  total_paid_amount?: number;
  total_due_amount?: number;
  total_payable_amount?: number;
  completed_orders_count?: number;
  // Addresses
  addresses?: ICustomerAddress[];
}
import { CUSTOMERS_API } from "@/api/api";
import { useDebouncedSearch } from "@/hooks/useDebounceSearch";
import { useResource } from "@/hooks/useResource";

export function useCustomers({
  hasPermission,
  searchField = "title",
}: {
  hasPermission: boolean;
  searchField?: string;
}) {
  // multiple search fields supported
  const { filters, setFilters, debouncedFilters } = useDebouncedSearch({
    name: "",
  });

  const resource = useResource<ICustomer>(CUSTOMERS_API, {
    perPage: 20,
    searchField: searchField,
    filters: debouncedFilters, // only apply AFTER debounce
    hasPermission,
    deleteConfig: {
      confirmText: "This will delete the customer permanently!",
      successText: "Customer deleted.",
      errorText: "Failed to delete customer",
    },
  });

  return {
    ...resource,
    filters, // live (for inputs)
    setFilters, // update instantly
  };
}
