import { useState, useEffect, useRef, useCallback } from "react";
import { SINGLE_MATERIAL_STOCKS_API } from "@/api/api";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { IMakeProductStock } from "./useMakeProductStock";

export function useInfiniteSingleMakeProductStock() {
  const [singleMakeProductStock, setMakeProductStock] = useState<
    IMakeProductStock[]
  >([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const { token } = useSelector((state: RootState) => state.user);
  const abortControllerRef = useRef<AbortController | null>(null);
  const [isFetch, setIsFetch] = useState(false);
  const [id, setId] = useState<number | null>(null);

  // Remove 'loading' from dependencies to prevent infinite loop
  const fetchPage = useCallback(
    async (pageToFetch: number, shouldReset = false) => {
      if (!isFetch || id === null) return;
      // Use a ref to track if we're currently loading to avoid race conditions
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      setLoading(true);
      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        const params = new URLSearchParams({
          page: String(pageToFetch),
          per_page: String(5),
          name: search,
        });

        const url = `${SINGLE_MATERIAL_STOCKS_API}/${id}?${params.toString()}`;
        const res = await fetch(url, {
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
            setMakeProductStock(json.data);
          } else {
            setMakeProductStock((prev) => [...prev, ...json.data]);
          }
          setTotal(json.meta?.total ?? 0);
        }
      } catch (err) {
        if ((err as any)?.name === "AbortError") return;
        console.error(err);
      } finally {
        setLoading(false);
      }
    },
    [token, isFetch, id]
  );

  const loadMore = useCallback(() => {
    setPage((prev) => prev + 1);
  }, []);

  // Load more when page changes (but not on initial page = 1)
  useEffect(() => {
    if (page > 1) {
      fetchPage(page);
    }
  }, [page, fetchPage, id, isFetch]);

  // Reset and fetch on filter change OR initial mount
  useEffect(() => {
    setMakeProductStock([]);
    setPage(1);
    setTotal(0);
    // Always fetch page 1 when filters change or on initial mount
    fetchPage(1, true);
  }, [fetchPage, id, isFetch]);

  // Check if we can load more
  const hasMore = singleMakeProductStock.length < total;

  // Prevent loadMore if already loading or no more items
  const safeLoadMore = useCallback(() => {
    if (loading || !hasMore) return;
    loadMore();
  }, [loading, hasMore, loadMore]);

  return {
    singleMakeProductStock,
    loading,
    hasMore,
    loadMore: safeLoadMore,
    isFetch,
    setIsFetch,
    id,
    setId,
  };
}
