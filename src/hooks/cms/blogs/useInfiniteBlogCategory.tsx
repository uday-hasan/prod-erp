import { useState, useEffect, useRef, useCallback } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { CmsBlogCategoryItem } from "./useCmsBlogCategory";
import { BLOG_CATEGORY_API } from "@/api/api";

export function useInfiniteBlogCategory(debounceMs = 400) {
  const [blogCategory, setBlogCategory] = useState<CmsBlogCategoryItem[]>([]);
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

        const res = await fetch(`${BLOG_CATEGORY_API}?${params.toString()}`, {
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
            setBlogCategory(json.data);
          } else {
            setBlogCategory((prev) => [...prev, ...json.data]);
          }
          setTotal(json.meta?.total ?? 0);
        }
      } catch (err) {
        if ((err as any)?.name === "AbortError") return;
        console.error("Error fetching blogCategory:", err);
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
    setBlogCategory([]);
    setPage(1);
    setTotal(0);
    fetchPage(1, true);
  }, [fetchPage, debouncedSearch]);

  const hasMore = blogCategory.length < total;

  // ✅ Prevent loading twice
  const safeLoadMore = useCallback(() => {
    if (loading || !hasMore) return;
    loadMore();
  }, [loading, hasMore, loadMore]);

  // ✅ Return everything
  return {
    blogCategory,
    loading,
    hasMore,
    loadMore: safeLoadMore,
    search, // ✅ Exposed search term
    setSearch, // ✅ Exposed setter
  };
}
