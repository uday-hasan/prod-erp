import { PRODUCT_MANUFACTURE_API } from "@/api/api";
import { useDebouncedSearch } from "../useDebounceSearch";
import { useResource } from "../useResource";

export interface ProductManufactureResponse {
  success: boolean;
  data: ProductManufacture[];
  meta: Meta;
  links: Links;
}

export interface ProductManufacture {
  id: number;
  produce_quantity: number;
  production_cost: string;
  average_unit_price: string;
  batch_no: string;
  produced_at: string; // ISO date string
  status: string;
  extra_note: string | null;
  manufacture_detail: ManufactureDetail[];
  product: Product;
  measurementUnit: MeasurementUnit;
  supplier: Supplier;
  created_by: CreatedBy;
  created_at: string; // datetime string
  updated_at: string; // datetime string
}

export interface ManufactureDetail {
  id: number;
  consumed_quantity: string;
  raw_material: RawMaterial;
  material_stock: MaterialStock;
}

export interface RawMaterial {
  id: number;
  name: string;
  type: "material" | "external"; // based on your data
}

export interface MaterialStock {
  id: number;
  unit_price: string;
}

export interface Product {
  id: number;
  name: string;
}

export interface MeasurementUnit {
  id: number;
  name: string;
}

export interface Supplier {
  id: number;
  name: string;
}

export interface CreatedBy {
  id: number;
  name: string;
}

export interface Meta {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
}

export interface Links {
  first: string;
  last: string;
  prev: string | null;
  next: string | null;
}

// Hook
export function useProductManufacture({
  hasPermission,
}: {
  hasPermission: boolean;
}) {
  const formatDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const today = new Date();
  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);

  // multiple search fields supported
  const { filters, setFilters, debouncedFilters } = useDebouncedSearch({
    product_name: "",
    start_date: formatDate(firstDay),
    end_date: formatDate(today),
    status: "",
  });

  const resource = useResource<ProductManufacture>(PRODUCT_MANUFACTURE_API, {
    perPage: 20,
    hasPermission,
    filters: debouncedFilters, // only apply AFTER debounce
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
