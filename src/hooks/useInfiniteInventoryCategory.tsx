import { useState, useEffect, useRef, useCallback } from "react";
import { CATEGORY_API } from "@/api/api";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { CategoryItem } from "./inventory/useInventoryCategory";

export function useInfiniteInventoryCategory({
  debounceMs = 400,
  hasPermission,
}: {
  debounceMs?: number;
  hasPermission: boolean;
}) {
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  const { token } = useSelector((state: RootState) => state.user);
  const abortControllerRef = useRef<AbortController | null>(null);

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

        // ✅ Add search param if exists
        if (search && search.trim()) {
          params.append("name", search.trim());
        }

        const res = await fetch(`${CATEGORY_API}?${params.toString()}`, {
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
            setCategories(json.data);
          } else {
            setCategories((prev) => [...prev, ...json.data]);
          }
          setTotal(json.meta?.total ?? 0);
        }
      } catch (err) {
        if ((err as any)?.name === "AbortError") return;
        console.error("Error fetching categories:", err);
      } finally {
        setLoading(false);
      }
    },
    [token, search]
  );

  const loadMore = useCallback(() => {
    setPage((prev) => prev + 1);
  }, []);

  // ✅ Load more when page changes
  useEffect(() => {
    if (page > 1) fetchPage(page);
  }, [page, fetchPage]);

  // ✅ Reset and refetch when search changes
  useEffect(() => {
    setCategories([]);
    setPage(1);
    setTotal(0);
    fetchPage(1, true);
  }, [fetchPage, search]);

  const hasMore = categories.length < total;

  const safeLoadMore = useCallback(() => {
    if (loading || !hasMore) return;
    loadMore();
  }, [loading, hasMore, loadMore]);

  return {
    categories,
    loading,
    hasMore,
    loadMore: safeLoadMore,
    search,
    setSearch,
  };
}
