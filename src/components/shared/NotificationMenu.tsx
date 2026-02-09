"use client";

import React, { useEffect, useRef, useState } from "react";
import { Bell, Loader2 } from "lucide-react";
import {
  useGetNotifications,
  type NotificationItem,
} from "@/hooks/notifications/useGetNotifications";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { NOTIFICATION_MARK_READ_API } from "@/api/api";
import { useRouter } from "next/navigation";

// const formatNotificationTime = (dateString: string): string => {
//   const date = new Date(dateString);
//   const now = new Date();
//   const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

//   if (diffInSeconds < 60) {
//     return "Just now";
//   }

//   const diffInMinutes = Math.floor(diffInSeconds / 60);
//   if (diffInMinutes < 60) {
//     return `${diffInMinutes} ${diffInMinutes === 1 ? "minute" : "minutes"} ago`;
//   }

//   const diffInHours = Math.floor(diffInMinutes / 60);
//   if (diffInHours < 24) {
//     return `${diffInHours} ${diffInHours === 1 ? "hour" : "hours"} ago`;
//   }

//   const diffInDays = Math.floor(diffInHours / 24);
//   if (diffInDays < 7) {
//     return `${diffInDays} ${diffInDays === 1 ? "day" : "days"} ago`;
//   }

//   // For older notifications, show the date
//   return date.toLocaleDateString("en-US", {
//     month: "short",
//     day: "numeric",
//     year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
//   });
// };

export const NotificationMenu: React.FC = () => {
  const [open, setOpen] = useState(false);

  const router = useRouter();
  const { token, user } = useSelector((state: RootState) => state.user);

  const isAdmin = user?.user_type === "admin";

  const { data, loading, loadingMore, refetchSilent, unreadCount, hasMore, loadMore } = useGetNotifications({
    hasPermission: isAdmin,
    // is_read: false,
  });



  const notifications = data ?? [];
  // We already request only unread notifications, so the count is simply the length
  // const unreadCount = notifications.length;

  // Audio element reference for notification sound
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const previousCountRef = useRef<number | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  // Initialize audio once on mount
  useEffect(() => {
    if (typeof window === "undefined") return;

    audioRef.current = new Audio("/sound/notification.wav");
    // Preload the audio for smoother playback
    audioRef.current.load();

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  // Click outside to close menu
  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    // Use mousedown instead of click for better UX
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  // Play sound when new notifications arrive
  useEffect(() => {
    if (!isAdmin) return;

    const prevCount = previousCountRef.current;

    // Only play sound if we already had a count before
    // and the new unread count is higher (i.e. new notifications came in)
    if (prevCount !== null && unreadCount > prevCount && audioRef.current) {
      // Ignore any play errors (e.g. browser autoplay restrictions)
      audioRef.current.play().catch(() => { });
    }

    previousCountRef.current = unreadCount;
  }, [unreadCount, isAdmin]);

  // Infinite scroll handler
  useEffect(() => {
    const scrollContainer = scrollContainerRef.current;
    if (!scrollContainer || !open) return;

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = scrollContainer;

      // Trigger load more when user scrolls to within 100px of the bottom
      if (scrollHeight - scrollTop - clientHeight < 100 && hasMore && !loadingMore) {
        loadMore();
      }
    };

    scrollContainer.addEventListener("scroll", handleScroll);
    return () => scrollContainer.removeEventListener("scroll", handleScroll);
  }, [open, hasMore, loadingMore, loadMore]);

  const handleClickNotification = async (item: NotificationItem) => {
    if (!isAdmin || !token) {
      setOpen(false);
      return;
    }

    // Determine navigation target based on notification type
    const targetPath = item.url;

    // Close menu
    setOpen(false);

    // Navigate to target path if available - do this immediately
    if (targetPath) {
      router.push(targetPath);
    }

    // Always call API to mark as read (for both read and unread notifications)
    // Do this asynchronously to not block navigation
    setTimeout(async () => {
      try {
        await fetch(`${NOTIFICATION_MARK_READ_API}/${item.id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        });
        refetchSilent();
      } catch (error) {
        console.error("Failed to mark notification as read", error);
      }
    }, 0);
  };

  useEffect(() => {
    if (!isAdmin) return;

    const interval = setInterval(() => {
      // background refresh: do not show loading spinner
      refetchSilent();
    }, 60_000); // 1 minute

    return () => clearInterval(interval);
  }, [isAdmin, refetchSilent]);

  // Only show for admin users
  if (!isAdmin) return null;

  return (
    <div ref={menuRef} className="relative">
      <button
        onClick={() => setOpen((prev) => !prev)}
        className="relative p-2.5 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-colors"
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full min-w-[1.25rem] h-5 flex items-center justify-center font-medium px-1">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-white/95 backdrop-blur-sm rounded-xl shadow-lg border border-gray-100 py-2 z-50">
          <div className="flex items-center justify-between px-4 pb-2 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <Bell size={16} className="text-gray-700" />
              <p className="text-sm font-semibold text-gray-800">
                Notifications
              </p>
            </div>
            {unreadCount > 0 && (
              <span className="text-xs bg-red-500 text-white rounded-full px-2 py-0.5">
                {unreadCount} new
              </span>
            )}
          </div>

          <div
            ref={scrollContainerRef}
            className="max-h-80 overflow-y-auto"
          >
            {loading && (
              <div className="flex items-center justify-center gap-2 py-6 text-gray-500 text-sm">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Loading notifications...</span>
              </div>
            )}

            {!loading && notifications.length === 0 && (
              <div className="py-6 text-center text-sm text-gray-500">
                No notifications found.
              </div>
            )}

            {!loading &&
              notifications.map((item, index) => (
                <button
                  key={index}
                  onClick={() => handleClickNotification(item)}
                  className={`w-full text-left px-4 py-3 flex gap-3 hover:bg-gray-50 transition-colors ${!item.is_read ? "bg-orange-50/60" : ""
                    }`}
                >
                  <div className="mt-1">
                    <span
                      className={`w-2 h-2 rounded-full inline-block ${item.is_read ? "bg-gray-300" : "bg-orange-500"
                        }`}
                    />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-800 line-clamp-1">
                      {item.title}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">
                      {item.body}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      {item.created_at}                    </p>
                  </div>
                </button>
              ))}

            {/* Loading more indicator */}
            {loadingMore && (
              <div className="flex items-center justify-center gap-2 py-3 text-gray-500 text-sm">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Loading more...</span>
              </div>
            )}

            {/* End of list indicator */}
            {!loading && !loadingMore && notifications.length > 0 && !hasMore && (
              <div className="py-3 text-center text-xs text-gray-400">
                No more notifications
              </div>
            )}
          </div>

          <div className="border-t border-gray-100 mt-1 px-4 py-2 text-xs text-right">
            <button
              onClick={() => setOpen(false)}
              className="text-gray-500 hover:text-gray-700 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

