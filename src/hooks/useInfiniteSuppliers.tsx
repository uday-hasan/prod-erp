// import { useState, useEffect, useRef, useCallback } from "react";
// import { SUPPLIERS_API } from "@/api/api";
// import { useSelector } from "react-redux";
// import { RootState } from "@/redux/rootReducer";
// import { SupplierInfo } from "./inventory/useSuppliers";


// export function useInfiniteSuppliers({
//   debounceMs = 400,
//   hasPermission,
//   supplier_type,
//   em = false,
// }: {
//   debounceMs?: number;
//   hasPermission: boolean;
//   supplier_type?: "material" | "external" | "product";
//   em?: boolean;
// }) {
//   const [suppliers, setSuppliers] = useState<SupplierInfo[]>([]);
//   const [page, setPage] = useState(1);
//   const [total, setTotal] = useState(0);
//   const [loading, setLoading] = useState(false);
//   const [search, setSearch] = useState(""); // internal search
//   const [debouncedSearch, setDebouncedSearch] = useState("");
//   const [supplierType, setSupplierType] = useState(supplier_type);
//   const [isEm, setIsEm] = useState(em);
//   const { token } = useSelector((state: RootState) => state.user);
//   const abortControllerRef = useRef<AbortController | null>(null);

//   // ✅ Debounce the search input
//   useEffect(() => {
//     const handler = setTimeout(() => {
//       setDebouncedSearch(search.trim());
//     }, debounceMs);

//     return () => clearTimeout(handler);
//   }, [search, debounceMs]);

//   // ✅ Core fetch function
//   const fetchPage = useCallback(
//     async (pageToFetch: number, shouldReset = false) => {
//       if (abortControllerRef.current) {
//         abortControllerRef.current.abort();
//       }

//       if (!hasPermission) return;

//       setLoading(true);
//       const controller = new AbortController();
//       abortControllerRef.current = controller;

//       try {
//         const params = new URLSearchParams({
//           page: String(pageToFetch),
//           per_page: "10",
//         });

//         // attach search param if any
//         if (debouncedSearch) {
//           params.append("name", debouncedSearch);
//         }
//         if (supplierType) {
//           params.append("type", supplierType);
//         }
//         if (isEm) {
//           params.append("em", "true");
//         }

//         const res = await fetch(`${SUPPLIERS_API}?${params.toString()}`, {
//           signal: controller.signal,
//           headers: {
//             "Content-Type": "application/json",
//             Accept: "application/json",
//             Authorization: `Bearer ${token}`,
//           },
//         });

//         const json = await res.json();

//         if (json.success) {
//           if (shouldReset || pageToFetch === 1) {
//             setSuppliers(json.data);
//           } else {
//             setSuppliers((prev) => [...prev, ...json.data]);
//           }
//           setTotal(json.meta?.total ?? 0);
//         }
//       } catch (err) {
//         if ((err as any)?.name === "AbortError") return;
//         console.error("Error fetching suppliers:", err);
//       } finally {
//         setLoading(false);
//       }
//     },
//     [token, debouncedSearch, supplierType, isEm]
//   );

//   // ✅ Load more
//   const loadMore = useCallback(() => {
//     setPage((prev) => prev + 1);
//   }, []);

//   // ✅ Fetch when page changes
//   useEffect(() => {
//     if (page > 1) fetchPage(page);
//   }, [page, fetchPage]);

//   // ✅ Reset and fetch on search change or mount
//   useEffect(() => {
//     setSuppliers([]);
//     setPage(1);
//     setTotal(0);
//     fetchPage(1, true);
//   }, [fetchPage, debouncedSearch, supplierType, isEm]);

//   const hasMore = suppliers.length < total;

//   // ✅ Prevent double load
//   const safeLoadMore = useCallback(() => {
//     if (loading || !hasMore) return;
//     loadMore();
//   }, [loading, hasMore, loadMore, supplierType, isEm]);

//   return {
//     suppliers,
//     loading,
//     hasMore,
//     loadMore: safeLoadMore,
//     search, // exposed search
//     setSearch, // setter for search
//     supplierType,
//     setSupplierType,
//     isEm, setIsEm
//   };
// }


import { useState, useEffect, useRef, useCallback } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { SUPPLIERS_API } from "@/api/api";
import { SupplierInfo } from "./inventory/useSuppliers";

interface UseInfiniteSuppliersProps {
  debounceMs?: number;
  hasPermission: boolean;
  supplier_type?: "material" | "external" | "product";
  em?: boolean;
}

export function useInfiniteSuppliers({
  debounceMs = 400,
  hasPermission,
  supplier_type,
  em = false,
}: UseInfiniteSuppliersProps) {
  const [suppliers, setSuppliers] = useState<SupplierInfo[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [supplierType, setSupplierType] = useState<
    "material" | "external" | "product" | undefined
  >(supplier_type);

  const [isEm, setIsEm] = useState(em);

  const { token } = useSelector((state: RootState) => state.user);
  const abortControllerRef = useRef<AbortController | null>(null);

  /**
   * ✅ Debounce search input
   */
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, debounceMs);

    return () => clearTimeout(timer);
  }, [search, debounceMs]);

  /**
   * ✅ Core fetch function
   */
  const fetchPage = useCallback(
    async (pageToFetch: number, shouldReset = false) => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      if (!hasPermission) return;

      setLoading(true);
      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        const params = new URLSearchParams({
          page: String(pageToFetch),
          per_page: "10",
        });

        if (debouncedSearch) {
          params.append("name", debouncedSearch);
        }

        if (supplierType) {
          params.append("type", supplierType);
        }

        if (isEm) {
          params.append("em", "true");
        }

        const response = await fetch(
          `${SUPPLIERS_API}?${params.toString()}`,
          {
            signal: controller.signal,
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const json = await response.json();

        if (json?.success) {
          if (shouldReset || pageToFetch === 1) {
            setSuppliers(json.data ?? []);
          } else {
            setSuppliers((prev) => [...prev, ...(json.data ?? [])]);
          }

          setTotal(json.meta?.total ?? 0);
        }
      } catch (error: any) {
        if (error?.name === "AbortError") return;
        console.error("Error fetching suppliers:", error);
      } finally {
        setLoading(false);
      }
    },
    [token, debouncedSearch, supplierType, isEm, hasPermission]
  );

  /**
   * ✅ Load next page
   */
  const loadMore = useCallback(() => {
    setPage((prev) => prev + 1);
  }, []);

  /**
   * ✅ Manual refetch (after create/update/delete)
   */
  const refetch = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    setSuppliers([]);
    setPage(1);
    setTotal(0);

    fetchPage(1, true);
  }, [fetchPage]);

  /**
   * ✅ Fetch when page changes
   */
  useEffect(() => {
    if (page > 1) {
      fetchPage(page);
    }
  }, [page, fetchPage]);

  /**
   * ✅ Reset when filters/search change
   */
  useEffect(() => {
    refetch();
  }, [debouncedSearch, supplierType, isEm, refetch]);

  const hasMore = suppliers.length < total;

  /**
   * ✅ Prevent double load
   */
  const safeLoadMore = useCallback(() => {
    if (loading || !hasMore) return;
    loadMore();
  }, [loading, hasMore, loadMore]);

  return {
    suppliers,
    loading,
    hasMore,
    loadMore: safeLoadMore,

    search,
    setSearch,

    supplierType,
    setSupplierType,

    isEm,
    setIsEm,

    refetch, // ✅ exposed
  };
}
