// Type definitions for CustomTable component

export interface ColumnDef<T> {
  header: string; // The text to show in the <thead>
  accessorKey?: keyof T; // The key to grab data from (e.g., 'status')
  render?: (item: T) => React.ReactNode; // Optional: Custom renderer for complex cells
  className?: string; // Specific rendering styles (e.g. "text-right")
  visible?: boolean; // Control visibility dynamically
}

export interface PaginationConfig {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  totalData?: number;
}
