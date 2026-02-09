import { useState, useEffect, useRef, useCallback } from "react";
import { RAW_MATERIALS_API } from "@/api/api";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { IRawMaterial } from "./useRawMaterial";

export function useInfiniteRawMaterial({
  type = "all",
  debounceMs = 400,
}: {
  type?: "all" | "material" | "external";
  debounceMs?: number;
}) {
  const [rawMaterial, setRawMaterial] = useState<IRawMaterial[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  // ✅ internal search handling with debounce
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const { token } = useSelector((state: RootState) => state.user);
  const abortControllerRef = useRef<AbortController | null>(null);

  // ✅ debounce effect for search
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, debounceMs);

    return () => clearTimeout(handler);
  }, [search, debounceMs]);

  // ✅ fetch function with debouncedSearch in dependencies
  const fetchPage = useCallback(
    async (pageToFetch: number, shouldReset = false) => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      setLoading(true);
      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        const params = new URLSearchParams({
          page: String(pageToFetch),
          per_page: String(7),
        });

        // ✅ add search filter if exists
        if (debouncedSearch) {
          params.append("name", debouncedSearch);
        }

        if (type !== "all") {
          params.set("type", type);
        }

        const url = `${RAW_MATERIALS_API}?${params.toString()}`;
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
            setRawMaterial(json.data);
          } else {
            setRawMaterial((prev) => [...prev, ...json.data]);
          }
          setTotal(json.meta?.total ?? 0);
        }
      } catch (err) {
        if ((err as any)?.name === "AbortError") return;
        console.error("Error fetching raw materials:", err);
      } finally {
        setLoading(false);
      }
    },
    [token, type, debouncedSearch]
  );

  // ✅ handle pagination
  const loadMore = useCallback(() => {
    setPage((prev) => prev + 1);
  }, []);

  // Load more when page changes (but not on initial page = 1)
  useEffect(() => {
    if (page > 1) {
      fetchPage(page);
    }
  }, [page, fetchPage]);

  // ✅ reset and fetch when search changes or mount
  useEffect(() => {
    setRawMaterial([]);
    setPage(1);
    setTotal(0);
    fetchPage(1, true);
  }, [fetchPage, debouncedSearch]);

  // ✅ load more control
  const hasMore = rawMaterial.length < total;
  const safeLoadMore = useCallback(() => {
    if (loading || !hasMore) return;
    loadMore();
  }, [loading, hasMore, loadMore]);

  // ✅ final return
  return {
    rawMaterial,
    loading,
    hasMore,
    loadMore: safeLoadMore,
    search, // expose for controlled input
    setSearch, // expose setter
  };
}
