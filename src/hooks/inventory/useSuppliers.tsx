import { SUPPLIERS_API } from "@/api/api";
import { useDebouncedSearch } from "../useDebounceSearch";
import { useResource } from "../useResource";

export interface SupplierInfo {
  id: number;
  name: string;
  phone: string;
  email: string;
  company_name: string;
  image: File | string | null;
  address: string;
  type: "material" | "external" | "product" | "-1";
  created_at: string;
}

export function useSuppliers({ hasPermission, supplier_type }: { hasPermission: boolean, supplier_type?: "-1" | "product" | "external" | "material" }) {
  // multiple search fields supported
  const { filters, setFilters, debouncedFilters } = useDebouncedSearch({
    name: "",
    type: supplier_type,
    em: false
  });

  const resource = useResource<SupplierInfo>(SUPPLIERS_API, {
    perPage: 20,
    filters: debouncedFilters, // only apply AFTER debounce
    hasPermission,
    deleteConfig: {
      confirmText: "This will delete the supplier permanently!",
      successText: "Supplier deleted.",
      errorText: "Failed to delete supplier",
    },
  });

  return {
    ...resource,
    filters, // live (for inputs)
    setFilters, // update instantly
  };
}
