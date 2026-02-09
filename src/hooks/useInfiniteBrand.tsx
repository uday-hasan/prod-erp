import { useState, useEffect, useRef, useCallback } from "react";
import { BRAND_API } from "@/api/api";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { IBrand } from "./inventory/useInventoryBrands";

export function useInfiniteBrand({
  debounceMs = 400,
  hasPermission,
}: {
  debounceMs?: number;
  hasPermission: boolean;
}) {
  const [brands, setBrands] = useState<IBrand[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState(""); // ✅ internal search
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const { token } = useSelector((state: RootState) => state.user);
  const abortControllerRef = useRef<AbortController | null>(null);

  // ✅ Debounce the search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, debounceMs);

    return () => clearTimeout(handler);
  }, [search, debounceMs]);

  // ✅ Core API fetch function
  const fetchPage = useCallback(
    async (pageToFetch: number, shouldReset = false) => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      if (!hasPermission) {
        return;
      }
      setLoading(true);
      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        const params = new URLSearchParams({
          page: String(pageToFetch),
          per_page: "10",
        });

        // ✅ Attach search param if any
        if (debouncedSearch) {
          params.append("name", debouncedSearch);
        }

        const res = await fetch(`${BRAND_API}?${params.toString()}`, {
          signal: controller.signal,
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        const json = await res.json();

        if (json.success) {
          if (shouldReset || pageToFetch === 1) {
            setBrands(json.data);
          } else {
            setBrands((prev) => [...prev, ...json.data]);
          }
          setTotal(json.meta?.total ?? 0);
        }
      } catch (err) {
        if ((err as any)?.name === "AbortError") return;
        console.error("Error fetching brands:", err);
      } finally {
        setLoading(false);
      }
    },
    [token, debouncedSearch]
  );

  // ✅ Load more pages
  const loadMore = useCallback(() => {
    setPage((prev) => prev + 1);
  }, []);

  // ✅ Fetch when page changes
  useEffect(() => {
    if (page > 1) fetchPage(page);
  }, [page, fetchPage]);

  // ✅ Reset when search changes or mount
  useEffect(() => {
    setBrands([]);
    setPage(1);
    setTotal(0);
    fetchPage(1, true);
  }, [fetchPage, debouncedSearch]);

  const hasMore = brands.length < total;

  // ✅ Prevent loading twice
  const safeLoadMore = useCallback(() => {
    if (loading || !hasMore) return;
    loadMore();
  }, [loading, hasMore, loadMore]);

  // ✅ Return everything
  return {
    brands,
    loading,
    hasMore,
    loadMore: safeLoadMore,
    search, // ✅ Exposed search term
    setSearch, // ✅ Exposed setter
  };
}
