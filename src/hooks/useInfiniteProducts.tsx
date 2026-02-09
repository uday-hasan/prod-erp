import { useState, useEffect, useRef, useCallback } from "react";
import { PRODUCTS_API } from "@/api/api";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { Product } from "./inventory/useProducts";

interface ProductFilters {
  category_id?: number;
  brand_id?: number;
  color_id?: number;
}

export function useInfiniteProducts(
  { hasPermission }: { hasPermission: boolean },
  filters?: ProductFilters,
  debounceMs = 400
) {
  const [products, setProducts] = useState<Product[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  // ✅ internal search management
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const { token } = useSelector((state: RootState) => state.user);
  const abortControllerRef = useRef<AbortController | null>(null);

  // ✅ debounce search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, debounceMs);

    return () => clearTimeout(handler);
  }, [search, debounceMs]);

  // ✅ fetch function with filters & search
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

        // ✅ optional filters
        if (filters?.category_id && filters.category_id !== -1)
          params.append("category_id", String(filters.category_id));
        if (filters?.brand_id && filters.brand_id !== -1)
          params.append("brand_id", String(filters.brand_id));
        if (filters?.color_id && filters.color_id !== -1)
          params.append("color_id", String(filters.color_id));

        // ✅ optional search term
        if (debouncedSearch) {
          params.append("name", debouncedSearch);
        }

        const res = await fetch(`${PRODUCTS_API}?${params.toString()}`, {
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
            setProducts(json.data);
          } else {
            setProducts((prev) => [...prev, ...json.data]);
          }
          setTotal(json.meta?.total ?? 0);
        }
      } catch (err) {
        if ((err as any)?.name === "AbortError") return;
        console.error("Error fetching products:", err);
      } finally {
        setLoading(false);
      }
    },
    [
      filters?.category_id,
      filters?.brand_id,
      filters?.color_id,
      token,
      debouncedSearch,
    ]
  );

  // ✅ pagination
  const loadMore = useCallback(() => {
    setPage((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (page > 1) fetchPage(page);
  }, [page, fetchPage]);

  // ✅ reset when filters or search change
  useEffect(() => {
    setProducts([]);
    setPage(1);
    setTotal(0);
    fetchPage(1, true);
  }, [
    fetchPage,
    filters?.category_id,
    filters?.brand_id,
    filters?.color_id,
    debouncedSearch,
  ]);

  const hasMore = products.length < total;

  const safeLoadMore = useCallback(() => {
    if (loading || !hasMore) return;
    loadMore();
  }, [loading, hasMore, loadMore]);

  // ✅ expose search and setter
  return {
    products,
    loading,
    hasMore,
    loadMore: safeLoadMore,
    search,
    setSearch,
  };
}
