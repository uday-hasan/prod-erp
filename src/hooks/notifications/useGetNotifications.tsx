import { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { NOTIFICATIONS_API } from "@/api/api";
import { RootState } from "@/redux/rootReducer";

export type NotificationItem = {
  id: number;
  notify_from_id: number;
  notify_to_id: number;
  title: string;
  body: string;
  type: string;
  icon: string;
  url: string;
  meta: Record<string, any>;
  is_read: boolean;
  read_at: string | null;
  priority: number;
  created_at: string;
  updated_at: string;
};

type UseGetNotificationsArgs = {
  hasPermission?: boolean;
  is_read?: boolean;
};

export function useGetNotifications({
  hasPermission,
  is_read,
}: UseGetNotificationsArgs) {
  const token = useSelector((state: RootState) => state.user.token);

  const [data, setData] = useState<NotificationItem[] | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [meta, setMeta] = useState<any>(null);

  /**
   * Core fetch function. Can run in "normal" or "silent" mode.
   * In silent mode we don't touch the loading state (used for background refresh).
   */
  const fetchData = useCallback(async ({ silent = false, page = 1, append = false } = {}) => {
    if (!token || !hasPermission) return;

    try {
      if (!silent && !append) {
        setLoading(true);
      } else if (append) {
        setLoadingMore(true);
      }

      const params = new URLSearchParams({
        page: String(page),
        per_page: "40",
      });

      // Optional server-side filter for read/unread
      if (typeof is_read === "boolean") {
        params.append("is_read", String(is_read));
      }

      const url = `${NOTIFICATIONS_API}?${params.toString()}`;

      const response = await fetch(url, {
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error("Network error");

      const json = await response.json();

      // Update meta information
      setMeta(json?.meta ?? null);

      // Check if there are more pages
      const currentPageNum = json?.meta?.current_page ?? 1;
      const lastPageNum = json?.meta?.last_page ?? 1;
      setHasMore(currentPageNum < lastPageNum);

      // Update data - append if loading more, replace otherwise
      if (append) {
        setData(prevData => [...(prevData ?? []), ...(json?.data ?? [])]);
      } else {
        setData(json?.data ?? []);
      }

      setUnreadCount(json?.unread ?? 0);
      setCurrentPage(currentPageNum);
      setError(null);
    } catch (err) {
      console.error("Failed to fetch notifications:", err);
      setError("Failed to fetch notifications");
      if (!append) {
        setData(null);
      }
    } finally {
      if (!silent && !append) {
        setLoading(false);
      } else if (append) {
        setLoadingMore(false);
      }
    }
  }, [token, hasPermission, is_read]);

  /**
   * Initial fetch — runs only when token or hasPermission changes
   */
  useEffect(() => {
    if (token && hasPermission) {
      fetchData({ page: 1 });
    }
  }, [token, hasPermission, is_read, fetchData]);

  /**
   * Stable refetch function — does NOT change every render
   */
  const refetch = useCallback(async () => {
    await fetchData({ page: 1 });
  }, [fetchData]);

  /**
   * Silent refetch — background refresh without toggling loading
   */
  const refetchSilent = useCallback(async () => {
    await fetchData({ silent: true, page: 1 });
  }, [fetchData]);

  /**
   * Load more notifications (next page)
   */
  const loadMore = useCallback(async () => {
    if (!hasMore || loadingMore) return;

    const nextPage = currentPage + 1;
    await fetchData({ page: nextPage, append: true });
  }, [hasMore, loadingMore, currentPage, fetchData]);

  return {
    data,
    loading,
    loadingMore,
    error,
    refetch,
    refetchSilent,
    unreadCount,
    setUnreadCount,
    hasMore,
    loadMore,
    meta
  };
}
