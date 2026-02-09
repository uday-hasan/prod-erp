import { useState, useEffect, useRef, useCallback } from "react";
import { COLOR_API } from "@/api/api";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { IColor } from "./inventory/useInventoryColors";

export function useInfiniteInventoryColor({
  debounceMs = 400,
  hasPermission,
}: {
  debounceMs?: number;
  hasPermission: boolean;
}) {
  const [color, setColor] = useState<IColor[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  // ✅ internal search handling
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const { token } = useSelector((state: RootState) => state.user);
  const abortControllerRef = useRef<AbortController | null>(null);

  // ✅ debounce effect for search
  useEffect(() => {
    if (!hasPermission) return;

    const handler = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, debounceMs);

    return () => clearTimeout(handler);
  }, [search, debounceMs]);

  // ✅ fetch function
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

        // ✅ add search filter if exists
        if (debouncedSearch) {
          params.append("name", debouncedSearch);
        }

        const res = await fetch(`${COLOR_API}?${params.toString()}`, {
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
            setColor(json.data);
          } else {
            setColor((prev) => [...prev, ...json.data]);
          }
          setTotal(json.meta?.total ?? 0);
        }
      } catch (err) {
        if ((err as any)?.name === "AbortError") return;
        console.error("Error fetching colors:", err);
      } finally {
        setLoading(false);
      }
    },
    [token, debouncedSearch]
  );

  // ✅ handle pagination
  const loadMore = useCallback(() => {
    setPage((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (page > 1) fetchPage(page);
  }, [page, fetchPage]);

  // ✅ reset and fetch when search changes or mount
  useEffect(() => {
    setColor([]);
    setPage(1);
    setTotal(0);
    fetchPage(1, true);
  }, [fetchPage, debouncedSearch]);

  // ✅ load more control
  const hasMore = color.length < total;
  const safeLoadMore = useCallback(() => {
    if (loading || !hasMore) return;
    loadMore();
  }, [loading, hasMore, loadMore]);

  // ✅ final return
  return {
    color,
    loading,
    hasMore,
    loadMore: safeLoadMore,
    search, // expose for controlled input
    setSearch, // expose setter
  };
}
