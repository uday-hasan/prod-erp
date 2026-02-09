// import { useState, useEffect, useRef, useCallback } from "react";
// import { MEASUREMENT_UNITS_API } from "@/api/api";
// import { useSelector } from "react-redux";
// import { RootState } from "@/redux/rootReducer";
// import { IUnitItem } from "./settings/useUnits";

// export function useInfiniteUnit({
//   debounceMs = 400,
//   hasPermission,
// }: {
//   debounceMs?: number;
//   hasPermission: boolean;
// }) {
//   const [units, setUnits] = useState<IUnitItem[]>([]);
//   const [page, setPage] = useState(1);
//   const [total, setTotal] = useState(0);
//   const [loading, setLoading] = useState(false);
//   const [search, setSearch] = useState("");

//   const { token } = useSelector((state: RootState) => state.user);
//   const abortControllerRef = useRef<AbortController | null>(null);

//   const fetchPage = useCallback(
//     async (pageToFetch: number, shouldReset = false) => {
//       // Cancel any previous request if a new one starts
//       if (abortControllerRef.current) {
//         abortControllerRef.current.abort();
//       }
//       if (!hasPermission) {
//         return;
//       }
//       setLoading(true);
//       const controller = new AbortController();
//       abortControllerRef.current = controller;

//       try {
//         const params = new URLSearchParams({
//           page: String(pageToFetch),
//           per_page: String(1),
//         });

//         // ✅ Add search term if defined
//         if (search && search.trim()) {
//           params.append("name", search.trim());
//         }

//         const url = `${MEASUREMENT_UNITS_API}?${params.toString()}`;
//         const res = await fetch(url, {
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
//             setUnits(json.data);
//           } else {
//             setUnits((prev) => [...prev, ...json.data]);
//           }
//           setTotal(json.meta?.total ?? 0);
//         }
//       } catch (err) {
//         if ((err as any)?.name === "AbortError") return; // ignore cancellation
//         console.error("Error fetching units:", err);
//       } finally {
//         setLoading(false);
//       }
//     },
//     [token, search]
//   );

//   const loadMore = useCallback(() => {
//     setPage((prev) => prev + 1);
//   }, []);

//   // Load more when page increases
//   useEffect(() => {
//     if (page > 1) {
//       fetchPage(page);
//     }
//   }, [page, fetchPage]);

//   // Reset and refetch when search term changes or on mount
//   useEffect(() => {
//     setUnits([]);
//     setPage(1);
//     setTotal(0);
//     fetchPage(1, true);
//   }, [fetchPage, search]);

//   const hasMore = units.length < total;

//   const safeLoadMore = useCallback(() => {
//     if (loading || !hasMore) return;
//     loadMore();
//   }, [loading, hasMore, loadMore]);

//   return {
//     units,
//     loading,
//     hasMore,
//     loadMore: safeLoadMore,
//     search,
//     setSearch,
//   };
// }


import { useState, useEffect, useRef, useCallback } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { MEASUREMENT_UNITS_API } from "@/api/api";
import { IUnitItem } from "./settings/useUnits";

interface UseInfiniteUnitProps {
  debounceMs?: number;
  hasPermission: boolean;
}

export function useInfiniteUnit({
  debounceMs = 400,
  hasPermission,
}: UseInfiniteUnitProps) {
  const [units, setUnits] = useState<IUnitItem[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  const { token } = useSelector((state: RootState) => state.user);
  const abortControllerRef = useRef<AbortController | null>(null);

  /**
   * Core fetch function
   */
  const fetchPage = useCallback(
    async (pageToFetch: number, shouldReset = false) => {
      // Cancel previous request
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
          per_page: "10", // change if needed
        });

        if (search.trim()) {
          params.append("name", search.trim());
        }

        const response = await fetch(
          `${MEASUREMENT_UNITS_API}?${params.toString()}`,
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
            setUnits(json.data ?? []);
          } else {
            setUnits((prev) => [...prev, ...(json.data ?? [])]);
          }

          setTotal(json.meta?.total ?? 0);
        }
      } catch (error: any) {
        if (error?.name === "AbortError") return;
        console.error("Error fetching measurement units:", error);
      } finally {
        setLoading(false);
      }
    },
    [token, search, hasPermission]
  );

  /**
   * Load next page (infinite scroll)
   */
  const loadMore = useCallback(() => {
    setPage((prev) => prev + 1);
  }, []);

  /**
   * Manual refetch (after create/update/delete)
   */
  const refetch = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    setUnits([]);
    setPage(1);
    setTotal(0);

    fetchPage(1, true);
  }, [fetchPage]);

  /**
   * Fetch when page changes
   */
  useEffect(() => {
    if (page > 1) {
      fetchPage(page);
    }
  }, [page, fetchPage]);

  /**
   * Reset when search changes
   */
  useEffect(() => {
    refetch();
  }, [search, refetch]);

  const hasMore = units.length < total;

  /**
   * Safe load more
   */
  const safeLoadMore = useCallback(() => {
    if (loading || !hasMore) return;
    loadMore();
  }, [loading, hasMore, loadMore]);

  return {
    units,
    loading,
    hasMore,
    loadMore: safeLoadMore,
    search,
    setSearch,
    refetch,
  };
}
