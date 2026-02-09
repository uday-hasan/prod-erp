import { DEPARTMENT_API } from "@/api/api";
import { useResource } from "@/hooks/useResource";
import { useDebouncedSearch } from "@/hooks/useDebounceSearch";
import { IStaff } from "./useStaff";

export interface Department {
  id: number;
  name: string;
  status: string;
  slug: string;
  created_at: string;
  updated_at: string;
  users: IStaff[] | null;
}
export function useDepartments({ hasPermission }: { hasPermission: boolean }) {
  // searchable fields
  const { filters, setFilters, debouncedFilters } = useDebouncedSearch({
    name: "",
    status: "",
  });

  const resource = useResource<Department>(DEPARTMENT_API, {
    perPage: 20,
    hasPermission,
    filters: debouncedFilters, // after debounce
    deleteConfig: {
      confirmText: "This will delete the department permanently!",
      successText: "Department deleted.",
      errorText: "Failed to delete department",
    },
  });

  return {
    ...resource,
    filters, // instant values for inputs
    setFilters, // update input fields
  };
}
