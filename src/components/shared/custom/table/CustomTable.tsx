import React, { ReactNode } from "react";
import { Package } from "lucide-react";
import CustomPagination from "../CustomPagination";
import { ColumnDef, PaginationConfig } from "./types";

interface CustomTableProps<T> {
    data: T[];
    columns: ColumnDef<T>[];
    isLoading: boolean;
    pagination?: PaginationConfig;
    onRowClick?: (item: T) => void;
    footer?: ReactNode; // Optional footer for summary totals
}

const TableSkeleton = ({ colCount }: { colCount: number }) => (
    <>
        {[...Array(5)].map((_, i) => (
            <tr key={i} className="border-b border-gray-100">
                {[...Array(colCount)].map((__, j) => (
                    <td key={j} className="px-6 py-4">
                        <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                    </td>
                ))}
            </tr>
        ))}
    </>
);

const EmptyState = ({ colSpan }: { colSpan: number }) => (
    <tr>
        <td colSpan={colSpan} className="px-6 py-20 text-center">
            <div className="flex flex-col items-center">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                    <Package className="w-10 h-10 text-gray-400" />
                </div>
                <p className="text-lg font-semibold text-gray-700 mb-1">
                    No data found
                </p>
                <p className="text-sm text-gray-500">
                    There are no records to display at the moment
                </p>
            </div>
        </td>
    </tr>
);

export function CustomTable<T extends { id: string | number }>({
    data,
    columns,
    isLoading,
    pagination,
    onRowClick,
    footer,
}: CustomTableProps<T>) {
    // Filter out hidden columns
    const visibleColumns = columns.filter((col) => col.visible !== false);

    return (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                            {visibleColumns.map((col, index) => (
                                <th
                                    key={index}
                                    className={`px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider ${col.className || ""
                                        }`}
                                >
                                    {col.header}
                                </th>
                            ))}
                        </tr>
                    </thead>

                    <tbody className="bg-white divide-y divide-gray-100">
                        {isLoading ? (
                            <TableSkeleton colCount={visibleColumns.length} />
                        ) : data.length === 0 ? (
                            <EmptyState colSpan={visibleColumns.length} />
                        ) : (
                            data.map((row) => (
                                <tr
                                    key={row.id}
                                    onClick={() => onRowClick && onRowClick(row)}
                                    className="hover:bg-gray-50 transition-colors"
                                >
                                    {visibleColumns.map((col, index) => (
                                        <td
                                            key={index}
                                            className={`px-6 py-4 whitespace-nowrap ${col.className || ""
                                                }`}
                                        >
                                            {col.render
                                                ? col.render(row) // Custom rendering logic
                                                : String(row[col.accessorKey!] || "-") // Default text rendering
                                            }
                                        </td>
                                    ))}
                                </tr>
                            ))
                        )}
                    </tbody>

                    {/* Optional Footer */}
                    {footer && !isLoading && data.length > 0 && footer}
                </table>
            </div>

            {/* Pagination */}
            {pagination && (
                <div className="px-4 pb-6">

                    <CustomPagination
                        page={pagination.currentPage}
                        setPage={pagination.onPageChange}
                        totalPages={pagination.totalPages}
                        totalData={pagination.totalData || 0}
                    />
                </div>
            )}
        </div>
    );
}
