// "use client";
// import { RootState } from "@/redux/rootReducer";
// import { useEffect, useState } from "react";
// import { useSelector } from "react-redux";
// import Swal from "sweetalert2";

// interface ResourceOptions<F = Record<string, any>> {
//   perPage?: number;
//   filters?: F;
//   hasPermission?: boolean;
//   searchField?: string; // default: "name"
//   deleteConfig?: {
//     confirmText?: string;
//     successText?: string;
//     errorText?: string;
//   };
// }

// export function useResource<
//   T,
//   F extends Record<string, any> = Record<string, any>
// >(apiUrl: string, options: ResourceOptions<F> = {}) {
//   const {
//     perPage = 20,
//     filters = {} as F,
//     searchField = "name",
//     deleteConfig = {},
//     hasPermission = true,
//   } = options;
//   const [page, setPage] = useState(1);
//   const [data, setData] = useState<T[] | null>(null);
//   const [loading, setLoading] = useState<boolean>(false);
//   const [total, setTotal] = useState<number>(0);
//   const [search, setSearch] = useState("");
//   const { token } = useSelector((state: RootState) => state.user);

//   useEffect(() => {
//     if (!hasPermission) return;
//     const controller = new AbortController();

//     const fetchData = async () => {
//       setLoading(true);
//       try {
//         const params = new URLSearchParams({
//           page: String(page),
//           per_page: String(perPage),
//         });

//         if (search) params.append(searchField, search);

//         // append filters dynamically
//         Object.entries(filters).forEach(([key, value]) => {
//           if (value !== undefined && value !== null && value !== -1) {
//             params.append(key, String(value));
//           }
//         });

//         const url = `${apiUrl}?${params.toString()}`;

//         const res = await fetch(url, {
//           signal: controller.signal,
//           headers: {
//             "content-type": "application/json",
//             Accept: "application/json",
//             Authorization: `Bearer ${token}`,
//           },
//         });
//         const json = await res.json();

//         if (json.success) {
//           setData(json.data);
//           setTotal(json.meta?.total ?? 0);
//         } else {
//           throw new Error(json.message || "API returned unsuccessful response");
//         }
//       } catch (err) {
//         if (err instanceof DOMException && err.name === "AbortError") return;
//         console.error(`Error fetching ${apiUrl}:`, err);
//         setData([]);
//         setTotal(0);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchData();
//     return () => controller.abort();
//   }, [page, setPage, perPage, search, filters, token, apiUrl, searchField]);

//   // Handle Delete
//   const handleDelete = async (id: number) => {
//     Swal.fire({
//       title: "Are you sure?",
//       text:
//         deleteConfig.confirmText || "This will delete the item permanently!",
//       icon: "warning",
//       showCancelButton: true,
//       confirmButtonColor: "#EF4444",
//       confirmButtonText: "Yes, delete it!",
//       cancelButtonText: "Cancel",
//     }).then(async (result) => {
//       if (!result.isConfirmed) return;

//       try {
//         const res = await fetch(`${apiUrl}/${id}`, {
//           method: "DELETE",
//           headers: {
//             "Content-Type": "application/json",
//             Accept: "application/json",
//             Authorization: `Bearer ${token}`,
//           },
//         });
//         const json = await res.json();
//         if (json.success) {
//           setData((prev) => prev?.filter((item: any) => item.id !== id) || []);
//           Swal.fire(
//             "Deleted!",
//             json.message ||
//               deleteConfig.successText ||
//               "Item has been deleted.",
//             "success"
//           );
//         } else {
//           Swal.fire(
//             "Error",
//             json.message || deleteConfig.errorText || "Failed to delete item",
//             "error"
//           );
//         }
//       } catch (err) {
//         console.error("Delete error:", err);
//         Swal.fire(
//           "Error",
//           deleteConfig.errorText || "Something went wrong.",
//           "error"
//         );
//       }
//     });
//   };

//   return {
//     data,
//     setData,
//     loading,
//     setLoading,
//     total,
//     handleDelete,
//     perPage,
//     search,
//     setSearch,
//     page,
//     setPage,
//   };
// }

"use client";
import { RootState } from "@/redux/rootReducer";
import { useEffect, useState, useCallback } from "react";
import { useSelector } from "react-redux";
import Swal from "sweetalert2";

interface ResourceOptions<F = Record<string, any>> {
  perPage?: number;
  filters?: F;
  hasPermission?: boolean;
  searchField?: string;
  deleteConfig?: {
    confirmText?: string;
    successText?: string;
    errorText?: string;
  };
}

export function useResource<
  T,
  F extends Record<string, any> = Record<string, any>
>(apiUrl: string, options: ResourceOptions<F> = {}) {
  const {
    perPage = 20,
    filters = {} as F,
    searchField = "name",
    deleteConfig = {},
    hasPermission = true,
  } = options;

  const [page, setPage] = useState(1);
  const [data, setData] = useState<T[] | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [total, setTotal] = useState<number>(0);
  const [search, setSearch] = useState("");

  const { token } = useSelector((state: RootState) => state.user);

  //  --------------------------------------------------------------
  // ✔ Create a clean refetch function
  //  --------------------------------------------------------------
  const refetch = useCallback(async () => {
    if (!hasPermission) return;

    const params = new URLSearchParams({
      page: String(page),
      per_page: String(perPage),
    });

    if (search) params.append(searchField, search);

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== -1 && value !== "-1" && value !== false) {
        params.append(key, String(value));
      }
    });

    const url = `${apiUrl}?${params.toString()}`;

    try {
      setLoading(true);

      const res = await fetch(url, {
        headers: {
          "content-type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const json = await res.json();

      if (json.success) {
        setData(json.data);
        setTotal(json.meta?.total ?? 0);
      } else {
        throw new Error(json.message || "API returned unsuccessful response");
      }
    } catch (err) {
      console.error(`Error fetching ${apiUrl}:`, err);
      setData([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [
    page,
    perPage,
    search,
    filters,
    token,
    apiUrl,
    searchField,
    hasPermission,
  ]);

  //  --------------------------------------------------------------
  // Fetch on mount + whenever params change
  //  --------------------------------------------------------------
  useEffect(() => {
    refetch();
  }, [refetch]);

  //  --------------------------------------------------------------
  // Delete handler (unchanged)
  //  --------------------------------------------------------------
  const handleDelete = async (id: number) => {
    Swal.fire({
      title: "Are you sure?",
      text:
        deleteConfig.confirmText || "This will delete the item permanently!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#EF4444",
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
    }).then(async (result) => {
      if (!result.isConfirmed) return;

      try {
        const res = await fetch(`${apiUrl}/${id}`, {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        const json = await res.json();

        if (json.success) {
          setData((prev) => prev?.filter((item: any) => item.id !== id) || []);
          Swal.fire(
            "Deleted!",
            json.message ||
            deleteConfig.successText ||
            "Item has been deleted.",
            "success"
          );
        } else {
          Swal.fire(
            "Error",
            json.message || deleteConfig.errorText || "Failed to delete item",
            "error"
          );
        }
      } catch (err) {
        console.error("Delete error:", err);
        Swal.fire(
          "Error",
          deleteConfig.errorText || "Something went wrong.",
          "error"
        );
      }
    });
  };

  return {
    data,
    setData,
    loading,
    setLoading,
    total,
    handleDelete,
    perPage,
    search,
    setSearch,
    page,
    setPage,
    refetch, // ← added here
  };
}
