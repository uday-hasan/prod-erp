import { useState, useEffect, useRef, useCallback } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { ICustomer } from "./useCustomers";
import { CUSTOMERS_API } from "@/api/api";

export function useInfiniteCustomer() {
  const [customer, setCustomer] = useState<ICustomer[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const { token } = useSelector((state: RootState) => state.user);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Remove 'loading' from dependencies to prevent infinite loop
  const fetchPage = useCallback(
    async (pageToFetch: number, shouldReset = false) => {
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
        });

        const url = `${CUSTOMERS_API}?${params.toString()}`;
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
            setCustomer(json.data);
          } else {
            setCustomer((prev) => [...prev, ...json.data]);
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
    [token]
  );

  const loadMore = useCallback(() => {
    setPage((prev) => prev + 1);
  }, []);

  // Load more when page changes (but not on initial page = 1)
  useEffect(() => {
    if (page > 1) {
      fetchPage(page);
    }
  }, [page, fetchPage]);

  // Reset and fetch on filter change OR initial mount
  useEffect(() => {
    setCustomer([]);
    setPage(1);
    setTotal(0);
    // Always fetch page 1 when filters change or on initial mount
    fetchPage(1, true);
  }, [fetchPage]);

  // Check if we can load more
  const hasMore = customer.length < total;

  // Prevent loadMore if already loading or no more items
  const safeLoadMore = useCallback(() => {
    if (loading || !hasMore) return;
    loadMore();
  }, [loading, hasMore, loadMore]);

  return {
    customer,
    loading,
    hasMore,
    loadMore: safeLoadMore,
    setCustomer,
  };
}
