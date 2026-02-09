import { DRAFT_ORDER_API } from "@/api/api";
import { useResource } from "@/hooks/useResource";
import { useDebouncedSearch } from "../useDebounceSearch";
import { toYMD } from "@/lib/utils";
export interface DraftOrderResponse {
  id: number;
  sales_person_id: number | null;
  customer_id: number;
  order_number: string;
  sub_total: number;
  grand_total: number;
  note: string | null;
  status: "pending" | "canceled" | "completed" | string;
  created_at: string;
  updated_at: string;
  details: DraftOrderDetail[];
  customer: DraftCustomer | null;
  sales_person: DraftSalesPerson | null;
  order_date: string;
}
export interface DraftSalesPerson {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;

}
export interface DraftOrderDetail {
  id: number;
  draft_order_id: number;
  product_id: number;
  stock_id: number | null;
  product: DraftProduct | null;
  stock: null;
  quantity: number;
  unite_price: string; // backend gives string like "100.00"
  sub_total: string;
  grand_total: string;
  created_at: string;
  updated_at: string;
  total_discount: string;
}
export interface DraftProduct {
  id: number;
  name: string;
  selling_price: string;
}

export interface DraftCustomer {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  gender: "male" | "female" | string;
  profile_photo: string | null;
  date_of_birth: string | null;
  company_name: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  postal_code: string | null;
  type: "industrial" | "regular" | string;
  status: "active" | "inactive" | string;
  created_at: string;
  updated_at: string;
  total_grand_total: number;
  total_paid_amount: number;
  total_due_amount: number;
  total_payable_amount: number;
  completed_orders_count: number; order_date: string
}

export function useDraftOrders({ hasPermission }: { hasPermission: boolean }) {
  const today = new Date();
  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);

  const { filters, setFilters, debouncedFilters } = useDebouncedSearch({
    order_number: "",
    start_date: toYMD(firstDay),
    end_date: toYMD(today),
  });

  const resource = useResource<DraftOrderResponse>(DRAFT_ORDER_API, {
    perPage: 20,
    hasPermission,
    filters: debouncedFilters, // only apply AFTER debounce
    deleteConfig: {
      confirmText: "This will delete the draft permanently!",
      successText: "Draft Removed.",
      errorText: "Failed to delete draft",
    },
  });

  return {
    ...resource,
    filters, // live (for inputs)
    setFilters, // update instantly
  };
}
