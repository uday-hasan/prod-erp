"use client";
import { ORDER_API } from "@/api/api";
import { useDebouncedSearch } from "@/hooks/useDebounceSearch";
import { useResource } from "@/hooks/useResource";
import { useMemo } from "react";
import { ICustomer, ICustomerAddress } from "../useCustomers";
import { Product as IProduct } from "../inventory/useProducts";
import { IStock } from "../inventory/useStokes";

export interface Product extends IProduct {
  id: number;
  order_id: number;
  product_id: number;
  quantity: number;
  unite_price: string;
  sub_total: string;
  grand_total: string;
  discount: string;
  total_discount: string;
  total_vat: string;
  is_refunded: number;
  created_at: string;
  updated_at: string;
  order_details_id?: number;
  vat?: string;
  product: { name: string; id: number };
  stock: IStock;
}

interface Billing {
  id: number;
  order_id: number;
  customer_id: number;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  billing_number: string;
  billing_address: string;
  created_at: string;
  updated_at: string;
}

export interface OrderInterface {
  billing: Billing;
  customer: ICustomer;
  customer_address: ICustomerAddress | null;
  created_at: string;
  updated_at: string;
  id: number;
  order_date: string;
  customer_id: number;
  order_number: string;
  sub_total: number;
  grand_total: number;
  vat_amount: number;
  discount_amount: number;
  payable_amount: number;
  paid_amount: number;
  due_amount: number;
  payment_method: string | null;
  note?: string | null;
  discount_type?: string | null;
  payment_status: string;
  status: string;
  products: Product[];
}
export function useOrders({
  hasPermission,
  searchField = "order_number",
}: // type,
{
  hasPermission: boolean;
  searchField?: string;
  // type: "pending" | "approved";
}) {
  const formatDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const today = new Date();
  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
  const lastDayOfMonth = new Date(
    today.getFullYear(),
    today.getMonth() + 1, // next month
    0 // day 0 = last day of previous month
  );

  const { filters, setFilters, debouncedFilters } = useDebouncedSearch({
    order_number: "",
    payment_status: "all",
    status: "all",
    start_date: formatDate(firstDay),
    end_date: formatDate(lastDayOfMonth),
  });

  const newFilters = useMemo(() => {
    return {
      ...debouncedFilters,
      payment_status:
        debouncedFilters.payment_status === "all"
          ? undefined
          : debouncedFilters.payment_status,
      status:
        debouncedFilters.status === "all" ? undefined : debouncedFilters.status,
    };
  }, [debouncedFilters]);

  const resource = useResource<OrderInterface>(ORDER_API, {
    perPage: 20,
    searchField: searchField,
    filters: newFilters, // only apply AFTER debounce
    hasPermission,
    deleteConfig: {
      confirmText: "This will delete the order permanently!",
      successText: "Order deleted.",
      errorText: "Failed to delete order",
    },
  });

  return {
    ...resource,
    filters, // live (for inputs)
    setFilters, // update instantly
  };
}
