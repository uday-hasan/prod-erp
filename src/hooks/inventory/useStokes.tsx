"use client";
import { STOCKS_API } from "@/api/api";
import { useDebouncedSearch } from "../useDebounceSearch";
import { useResource } from "../useResource";
export interface IStock {
  id: number;
  product_id: number;
  product: {
    id: number;
    name: string;
  };
  supplier: {
    id: number;
    name: string;
    company_name: string;
  };
  brand: {
    id: number;
    name: string;
  };
  measurementUnit: {
    id: number;
    name: string;
  };
  supplier_id: number;
  source_type: "purchase" | "manufacture";
  measurement_unit_id: number;
  batch_no: string;
  invoice_no: string;
  imported_quantity: number;
  available_quantity: number;
  unit_price: number;
  payable_amount: number;
  paid_amount: number;
  due_amount: number;
  total_price: number;
  discount: number;
  tax: number;
  imported_date: string; // ISO date string (e.g., "2025-09-15")
  expired_date: string; // ISO date string (e.g., "2025-09-20")
  extra_note: string;
  created_at: string;
  updated_at: string;
  purchase_price: number | null;
  status: string;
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

export function useStokes({ hasPermission }: { hasPermission: boolean }) {
  // multiple search fields supported
  const { filters, setFilters, debouncedFilters } = useDebouncedSearch({
    name: "",
  });

  const resource = useResource<IStock>(STOCKS_API, {
    perPage: 20,
    filters: debouncedFilters,
    hasPermission,
    deleteConfig: {
      confirmText: "This will delete the stock permanently!",
      successText: "Stock deleted.",
      errorText: "Failed to delete stock",
    },
  });

  return {
    ...resource,
    filters, // live (for inputs)
    setFilters, // update instantly
  };
}

// const useStokes = () => {
//   const [stokes, setStokes] = useState<IStock[]>([]);
//   const [loading, setLoading] = useState(false);
//   const [page, setPage] = useState(1);
//   const [perPage] = useState(20); // fixed page size
//   const [total, setTotal] = useState(0);
//   const { token } = useSelector((state: RootState) => state.user);

//   useEffect(() => {
//     (async () => {
//       try {
//         const params = new URLSearchParams({
//           page: page.toString(),
//           per_page: perPage.toString(),
//         });
//         setLoading(true);
//         const res = await fetch(`${STOCKS_API}?${params.toString()}`, {
//           method: "GET",
//           headers: {
//             Authorization: `Bearer ${token}`,
//             "content-type": "application/json",
//             Accept: "application/json",
//           },
//         });
//         const data = await res.json();
//         setStokes(data.data || []);
//         setTotal(data.meta?.total || 0);
//       } catch (error) {
//         console.log(error);
//       } finally {
//         setLoading(false);
//       }
//     })();
//   }, [token, page, perPage]);
//   const handleDelete = async (id: number) => {
//     Swal.fire({
//       title: "Are you sure?",
//       text: "This will delete the stock permanently!",
//       icon: "warning",
//       showCancelButton: true,
//       confirmButtonColor: "#EF4444",
//       confirmButtonText: "Yes, delete it!",
//       cancelButtonText: "Cancel",
//     }).then(async (result) => {
//       if (!result.isConfirmed) return;

//       try {
//         const res = await fetch(`${STOCKS_API}/${id}`, {
//           method: "DELETE",
//           headers: {
//             "Content-Type": "application/json",
//             Accept: "application/json",
//             Authorization: `Bearer ${token}`,
//           },
//         });
//         const json = await res.json();
//         if (json.success) {
//           setStokes((prev) => prev.filter((p) => p.id !== id));
//           Swal.fire("Deleted!", "Stock has been deleted.", "success");
//         } else {
//           Swal.fire("Error", json.message || "Failed to delete stock", "error");
//         }
//       } catch (err) {
//         console.error(err);
//         Swal.fire("Error", "Something went wrong.", "error");
//       }
//     });
//   };
//   return {
//     stokes,
//     setStokes,
//     page,
//     setPage,
//     perPage,
//     total,
//     loading,
//     handleDelete,
//   };
// };

// export default useStokes;
