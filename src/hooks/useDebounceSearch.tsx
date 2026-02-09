import { useEffect, useState } from "react";

/**
 * A generic debounced search hook for multiple search options.
 *
 * @param initialFilters - initial filter state (object)
 * @param delay - debounce delay in ms
 */
export function useDebouncedSearch<T extends Record<string, any>>(
  initialFilters: T,
  delay: number = 500
) {
  const [filters, setFilters] = useState<T>(initialFilters);
  const [debouncedFilters, setDebouncedFilters] = useState<T>(initialFilters);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedFilters(filters);
    }, delay);

    return () => clearTimeout(handler);
  }, [filters, delay]);

  return {
    filters, // live values (instant updates)
    setFilters, // update filters instantly
    debouncedFilters, // only updates after delay
  };
}
