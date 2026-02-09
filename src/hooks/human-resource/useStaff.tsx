import { SALES_PERSON_API, STAFF_LIST_API } from "@/api/api";
import { useDebouncedSearch } from "../useDebounceSearch";
import { useResource } from "../useResource";
import { Department } from "./useDepartment";

export interface IStaff {
  id: number;
  name: string;
  email: string;
  phone: string;
  username: string;
  status: "active" | "inactive";
  parent?: string | null;
  roles: { name?: string }[];
  departments: Department[];
  salary_amount?: number;
  user_type?: string;
  designation?: string;
  tada_limit?: number;
  sale_targets: any[];
  tada?: {
    tada_limit: number | null;
    tada_current_month: Record<string, any> | any[];
  };
}

export function useStaff({
  hasPermission,
  salesPerson = false,
}: {
  hasPermission: boolean;
  salesPerson?: boolean;
}) {
  // multiple search fields supported
  const { filters, setFilters, debouncedFilters } = useDebouncedSearch({
    name: "",
  });
  const url = salesPerson ? SALES_PERSON_API : STAFF_LIST_API;
  const resource = useResource<IStaff>(url, {
    perPage: 20,
    filters: debouncedFilters, // only apply AFTER debounce
    hasPermission,
    deleteConfig: {
      confirmText: "This will delete the staff permanently!",
      successText: "Staff deleted.",
      errorText: "Failed to delete staff",
    },
  });
  return {
    ...resource,
    filters, // live (for inputs)
    setFilters, // update instantly
  };
}
