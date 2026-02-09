import { PRODUCTS_API } from "@/api/api";
import { useResource } from "@/hooks/useResource";
import { useDebouncedSearch } from "../useDebounceSearch";
import { IStock } from "./useStokes";
export interface ProductCategory {
  id: number;
  name: string;
}

export interface ProductBrand {
  id: number;
  name: string;
}

export interface ProductColor {
  id: number;
  name: string;
}

export interface MeasurementUnit {
  id: number;
  name: string;
}

export interface Product {
  id: number;
  name: string;
  sku: string;
  product_type: "physical" | "digital" | "service" | "bundle";
  image: File | string;
  barcode: string | null;
  qrcode: string | null;
  model_number: string;
  serial_number: string;
  description: string;
  purchase_price: string;
  selling_price: string;
  discount_value: string;
  discount_type: "fixed" | "percent";
  tax_percent: string;
  tax_type: "inclusive" | "exclusive";
  stock_warning_qty: number;
  product_grade: "monograde" | "multigrade";
  is_refundable: "0" | "1";
  status: string;
  category: ProductCategory;
  brand: ProductBrand;
  measurementUnit: MeasurementUnit;
  color: ProductColor;
  created_at: string;
  updated_at: string;
  stocks: IStock[];
  stock_available_quantity: number;
  pack_size: number;
}

export function useProducts({
  hasPermission,
  perPage = 20,
}: {
  hasPermission: boolean;
  perPage?: number;
}) {
  // multiple search fields supported
  const { filters, setFilters, debouncedFilters } = useDebouncedSearch({
    name: "",
    category_id: -1,
    brand_id: -1,
    color_id: -1,
    product_grade: "",
  });

  const resource = useResource<Product>(PRODUCTS_API, {
    perPage,
    hasPermission,
    filters: debouncedFilters,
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
