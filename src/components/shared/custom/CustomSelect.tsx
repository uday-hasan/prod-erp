// "use client";

// import React, {
//   useEffect,
//   useMemo,
//   useRef,
//   useState,
//   useCallback,
// } from "react";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import { Input } from "@/components/ui/input";
// import CustomInput from "./CustomInput";

// interface Option {
//   label: string;
//   value: string;
// }

// interface CustomSelectProps {
//   options: Option[];
//   value: string;
//   onChange: (value: string) => void;
//   placeholder?: string;
//   emptyText?: string;
//   debounceMs?: number;
//   selectTrigger?: string;
//   onLoadMore?: () => void;
//   hasMore?: boolean;
//   loading?: boolean;
//   onSearchChange?: (term: string) => void;
//   minSearchLength?: number;
//   className?: string;
// }

// const CustomSelect: React.FC<CustomSelectProps> = ({
//   options,
//   value,
//   onChange,
//   placeholder = "Select option...",
//   emptyText = "No results found",
//   debounceMs = 300,
//   selectTrigger = "Select",
//   onLoadMore,
//   hasMore = false,
//   loading = false,
//   onSearchChange,
//   minSearchLength = 0,
//   className,
// }) => {
//   const [search, setSearch] = useState("");
//   const [debouncedSearch, setDebouncedSearch] = useState("");
//   const [isOpen, setIsOpen] = useState(false);
//   const scrollContainerRef = useRef<HTMLDivElement>(null);
//   const throttleRef = useRef(false);
//   const [currentSelected, setCurrentSelected] = useState<Option | null>(null);

//   // ✅ Keep currentSelected synced with value and options
//   useEffect(() => {
//     // 🧠 Treat "0", "", null, undefined as no selection
//     if (value === "" || value === null || value === undefined) {
//       setCurrentSelected(null);
//       return;
//     }

//     const found = options.find((opt) => opt.value === value);

//     if (found) {
//       setCurrentSelected((prev) => {
//         if (!prev || prev.value !== found.value || prev.label !== found.label) {
//           return found;
//         }
//         return prev;
//       });
//     } else {
//       // ⚡ Do NOT force label to raw value unless explicitly needed
//       setCurrentSelected(null);
//     }
//   }, [value, options]);

//   // ✅ Debounce local search + call parent onSearchChange
//   useEffect(() => {
//     const handler = setTimeout(() => {
//       const term = search.toLowerCase().trim();
//       setDebouncedSearch(term);

//       if (onSearchChange) {
//         if (term.length >= minSearchLength || term.length === 0) {
//           onSearchChange(term);
//         }
//       }
//     }, debounceMs);

//     return () => clearTimeout(handler);
//   }, [search, debounceMs, minSearchLength, onSearchChange]);

//   // ✅ Local filter (only useful if options already loaded)
//   const filteredOptions = useMemo(() => {
//     if (!debouncedSearch) return options;
//     return options.filter((opt) =>
//       opt.label.toLowerCase().includes(debouncedSearch)
//     );
//   }, [options, debouncedSearch]);

//   // ✅ Highlight search match
//   const highlightMatch = (text: string) => {
//     if (!debouncedSearch) return text;
//     const regex = new RegExp(`(${debouncedSearch})`, "ig");
//     const highlighted = text.replace(
//       regex,
//       `<span class="text-orange-600 font-medium">$1</span>`
//     );
//     return <span dangerouslySetInnerHTML={{ __html: highlighted }} />;
//   };

//   // ✅ Scroll callback ref
//   const scrollContainerCallbackRef = useCallback(
//     (node: HTMLDivElement | null) => {
//       if (node) scrollContainerRef.current = node;
//     },
//     []
//   );

//   // ✅ Infinite scroll (scroll listener)
//   const handleScroll = useCallback(
//     (e: Event) => {
//       if (!onLoadMore || !hasMore || loading || throttleRef.current) return;

//       const target = e.target as HTMLDivElement;
//       const { scrollTop, scrollHeight, clientHeight } = target;

//       if (scrollTop + clientHeight >= scrollHeight - 20) {
//         throttleRef.current = true;
//         onLoadMore();
//         setTimeout(() => (throttleRef.current = false), 300);
//       }
//     },
//     [onLoadMore, hasMore, loading]
//   );

//   // ✅ Attach/detach scroll listener
//   useEffect(() => {
//     const container = scrollContainerRef.current;
//     if (!container || !isOpen) return;
//     container.addEventListener("scroll", handleScroll, { passive: true });
//     return () => {
//       container.removeEventListener("scroll", handleScroll);
//     };
//   }, [handleScroll, isOpen]);

//   // ✅ Reset search when dropdown closes
//   useEffect(() => {
//     if (!isOpen) setSearch("");
//   }, [isOpen]);

//   return (
//     <Select
//       value={value}
//       onValueChange={(val) => {
//         onChange(val);
//         const selectedOption = options.find((opt) => opt.value === val);
//         if (selectedOption) setCurrentSelected(selectedOption);
//       }}
//       onOpenChange={setIsOpen}
//     >
//       <SelectTrigger
//         className={`w-full rounded-lg border-2 border-orange-300 hover:border-orange-400 bg-orange-50/25 text-orange-900 placeholder-orange-800 px-4 py-3 text-sm font-medium  transition-all focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-orange-200/50 ${className}`}
//       >
//         <SelectValue
//           placeholder={placeholder || selectTrigger}
//           aria-label={currentSelected?.label}
//         >
//           {currentSelected?.label || placeholder || selectTrigger}
//         </SelectValue>
//       </SelectTrigger>

//       <SelectContent className="max-h-64" ref={scrollContainerCallbackRef}>
//         {/* Search bar */}
//         <div className="p-2 sticky top-0 bg-white z-10 border-b">
//           <Input
//             placeholder="Search..."
//             value={search}
//             onChange={(e) => setSearch(e.target.value)}
//             onKeyDown={(e) => e.stopPropagation()}
//             className="h-8 border-orange-500/50"
//           />
//         </div>

//         {/* Scrollable container */}
//         <div className="max-h-48 overflow-y-auto">
//           {/* Options */}
//           {filteredOptions.length > 0 ? (
//             filteredOptions.map((opt) => (
//               <SelectItem key={opt.value} value={opt.value} className="">
//                 {highlightMatch(opt.label)}
//               </SelectItem>
//             ))
//           ) : (
//             <div className="px-3 py-2 text-sm text-gray-500">{emptyText}</div>
//           )}

//           {/* Loading spinner */}
//           {loading && (
//             <div className="px-3 py-2 text-sm text-gray-500 flex items-center justify-center">
//               <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-orange-500 mr-2"></div>
//               Loading more...
//             </div>
//           )}

//           {/* Infinite scroll trigger */}
//           {hasMore && !loading && onLoadMore && (
//             <div
//               className="h-1 w-full"
//               ref={(node) => {
//                 if (!node) return;
//                 const observer = new IntersectionObserver((entries) => {
//                   if (entries[0].isIntersecting && !throttleRef.current) {
//                     throttleRef.current = true;
//                     onLoadMore();
//                     setTimeout(() => {
//                       throttleRef.current = false;
//                     }, 300);
//                   }
//                 });
//                 observer.observe(node);
//                 return () => observer.disconnect();
//               }}
//             />
//           )}
//         </div>
//       </SelectContent>
//     </Select>
//   );
// };

// export default CustomSelect;


"use client";

import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
  useCallback,
} from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";

interface Option {
  label: string;
  value: string;
}

interface CustomSelectProps {
  options: Option[];
  value: string;
  onChange: (value: string) => void;
  label?: string;
  required?: boolean;
  error?: string;
  placeholder?: string;
  emptyText?: string;
  debounceMs?: number;
  selectTrigger?: string;
  onLoadMore?: () => void;
  hasMore?: boolean;
  loading?: boolean;
  onSearchChange?: (term: string) => void;
  minSearchLength?: number;
  className?: string;
}

const CustomSelect: React.FC<CustomSelectProps> = ({
  options,
  value,
  onChange,
  label = "",
  required = false,
  error = "",
  placeholder = "Select option...",
  emptyText = "No results found",
  debounceMs = 300,
  selectTrigger = "Select",
  onLoadMore,
  hasMore = false,
  loading = false,
  onSearchChange,
  minSearchLength = 0,
  className,
}) => {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const throttleRef = useRef(false);
  const [currentSelected, setCurrentSelected] = useState<Option | null>(null);

  // Sync currentSelected with value and options
  // Cache the selected option to preserve it even when it's not in current options
  useEffect(() => {
    // Treat "0", "", null, undefined as no selection
    if (!value || value === "0") {
      setCurrentSelected(null);
      return;
    }
    const found = options.find((opt) => opt.value === value);
    if (found) {
      // Only update if we found the option in the current list
      setCurrentSelected(found);
    }
    // If not found, keep the previous selection cached (don't set to null)
  }, [value, options]);

  // Debounce search
  useEffect(() => {
    const handler = setTimeout(() => {
      const term = search.toLowerCase().trim();
      setDebouncedSearch(term);

      if (onSearchChange) {
        if (term.length >= minSearchLength || term.length === 0) {
          onSearchChange(term);
        }
      }
    }, debounceMs);
    return () => clearTimeout(handler);
  }, [search, debounceMs, minSearchLength, onSearchChange]);

  // Local filter
  const filteredOptions = useMemo(() => {
    if (!debouncedSearch) return options;
    return options.filter((opt) =>
      opt.label.toLowerCase().includes(debouncedSearch)
    );
  }, [options, debouncedSearch]);

  // Highlight match
  const highlightMatch = (text: string) => {
    if (!debouncedSearch) return text;
    const regex = new RegExp(`(${debouncedSearch})`, "ig");
    return (
      <span
        dangerouslySetInnerHTML={{
          __html: text.replace(
            regex,
            `<span class="text-orange-600 font-medium">$1</span>`
          ),
        }}
      />
    );
  };

  // Scroll callback ref
  const scrollContainerCallbackRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (node) scrollContainerRef.current = node;
    },
    []
  );

  // Infinite scroll handler
  const handleScroll = useCallback(
    (e: Event) => {
      if (!onLoadMore || !hasMore || loading || throttleRef.current) return;

      const target = e.target as HTMLDivElement;
      const { scrollTop, scrollHeight, clientHeight } = target;

      if (scrollTop + clientHeight >= scrollHeight - 20) {
        throttleRef.current = true;
        onLoadMore();
        setTimeout(() => (throttleRef.current = false), 300);
      }
    },
    [onLoadMore, hasMore, loading]
  );

  // Attach/detach scroll listener
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container || !isOpen) return;
    container.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      container.removeEventListener("scroll", handleScroll);
    };
  }, [handleScroll, isOpen]);

  // Reset search when dropdown closes
  useEffect(() => {
    if (!isOpen) setSearch("");
  }, [isOpen]);

  return (
    <div className="w-full">
      {/* Label */}
      {label && (
        <label className="block text-sm font-medium text-orange-900 mb-2">
          {label}
          {required && <span className="text-orange-600 ml-1">*</span>}
        </label>
      )}

      <Select
        value={value}
        onValueChange={(val) => {
          onChange(val);
          const option = options.find((opt) => opt.value === val);
          setCurrentSelected(option || null);
        }}
        onOpenChange={setIsOpen}
      >
        <SelectTrigger
          className={`w-full rounded-lg border-2 px-4 py-3 text-sm font-medium bg-orange-50/25 text-orange-900 border-orange-300 hover:border-orange-400 transition-all focus:border-orange-500 focus:bg-white focus:outline-none hover:ring-4 hover:ring-orange-200/50 focus:ring-4 focus:ring-orange-200/50 ${error ? "border-red-400" : ""
            } ${className}`}
        >
          <SelectValue
            placeholder={placeholder || selectTrigger}
            aria-label={currentSelected?.label}
          >
            {currentSelected?.label || placeholder || selectTrigger}
          </SelectValue>
        </SelectTrigger>

        <SelectContent className="max-h-64" ref={scrollContainerCallbackRef}>
          {/* Search bar */}
          <div className="p-2 sticky top-0 bg-white z-10 border-b">
            <Input
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.stopPropagation()}
              className="h-8 border-orange-500/50"
            />
          </div>

          {/* Scrollable container */}
          <div className="max-h-48 overflow-y-auto">
            {/* Options */}
            {filteredOptions.length > 0 ? (
              filteredOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {highlightMatch(opt.label)}
                </SelectItem>
              ))
            ) : (
              <div className="px-3 py-2 text-sm text-gray-500">
                {emptyText}
              </div>
            )}

            {/* Loading spinner */}
            {loading && (
              <div className="px-3 py-2 text-sm text-gray-500 flex items-center justify-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-orange-500 mr-2"></div>
                Loading more...
              </div>
            )}

            {/* Infinite scroll trigger */}
            {hasMore && !loading && onLoadMore && (
              <div
                className="h-1 w-full"
                ref={(node) => {
                  if (!node) return;
                  const observer = new IntersectionObserver((entries) => {
                    if (entries[0].isIntersecting && !throttleRef.current) {
                      throttleRef.current = true;
                      onLoadMore();
                      setTimeout(() => {
                        throttleRef.current = false;
                      }, 300);
                    }
                  });
                  observer.observe(node);
                  return () => observer.disconnect();
                }}
              />
            )}
          </div>
        </SelectContent>
      </Select>

      {/* Error message */}
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
};

export default CustomSelect;
