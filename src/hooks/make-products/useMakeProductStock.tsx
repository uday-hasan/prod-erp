import { MATERIAL_STOCKS_API } from "@/api/api";
import { RootState } from "@/redux/rootReducer";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import Swal from "sweetalert2";
import { useDebouncedSearch } from "../useDebounceSearch";
import { useResource } from "../useResource";
import { toYMD } from "@/lib/utils";
import { SupplierInfo } from "../inventory/useSuppliers";

export interface IMakeProductStock {
  id: number;
  raw_material_id: number;
  raw_material: string;
  supplier_id: number;
  supplier: string;
  supplier_info: SupplierInfo;
  measurement_unit_id: number;
  measurement_unit: string;
  brand_id: number;
  brand: string;
  batch_no: string;
  invoice_no: string;
  imported_quantity: number;
  available_quantity: number;
  unit_price: string;
  total_price: string;
  imported_date: string; // YYYY-MM-DD
  expired_date: string; // YYYY-MM-DD
  paid_amount: string;
  due_amount: string;
  status: "available" | "out_of_stock" | string;
  reference_note: string;
  created_at: string; // YYYY-MM-DD HH:mm:ss
  updated_at: string; // YYYY-MM-DD HH:mm:ss
  is_approved: boolean;
  is_canceled: boolean;
  approved_by: {
    id: number;
    name: string;
    email: string;
  } | null;
  canceled_by: {
    id: number;
    name: string;
    email: string;
  } | null;
}
export interface ICreateProductStock
  extends Omit<
    IMakeProductStock,
    | "id"
    | "raw_material"
    | "supplier"
    | "measurement_unit"
    | "brand"
    | "created_at"
    | "updated_at"
    | "supplier_info"
  > {}

// Hook
export function useMakeProductStock({
  hasPermission,
}: {
  hasPermission: boolean;
}) {
  // multiple search fields supported
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const { filters, setFilters, debouncedFilters } = useDebouncedSearch({
    raw_material: "",
    supplier_id: "",
    start_date: toYMD(firstDay),
    end_date: toYMD(lastDay),
    sub_type: "",
  });

  const resource = useResource<IMakeProductStock>(MATERIAL_STOCKS_API, {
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
