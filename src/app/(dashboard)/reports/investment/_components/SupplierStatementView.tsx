"use client";

import React, { useState, useEffect, Dispatch, SetStateAction } from "react";
import { Loader2, Printer } from "lucide-react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { formatCurrency } from "@/lib/fotmatCurrency";
import { SUPPLIERS_API } from "@/api/api";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { SupplierStatementResponse, SupplierStatementTransaction } from "@/types/supplierStatement";
import SupplierStatementPrintView from "./SupplierStatementPrintView";
import CustomBasicSelect from "@/components/shared/custom/CustomBasicSelect";

interface SupplierStatementViewProps {
    supplierId: number;
    supplierName: string;
    startDate: string;
    endDate: string;
    showAll: number;
    orderBy: "asc" | "desc";
    onChange: Dispatch<SetStateAction<any>>
}

const SupplierStatementView: React.FC<SupplierStatementViewProps> = ({
    supplierId,
    supplierName,
    startDate,
    endDate,
    showAll,
    orderBy,
    onChange
}) => {
    const { token } = useSelector((state: RootState) => state.user);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [statementData, setStatementData] = useState<SupplierStatementResponse | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [openPrintModal, setOpenPrintModal] = useState(false);

    const fetchStatementData = async (page: number = 1) => {
        try {
            setLoading(true);
            setError(null);

            const response = await fetch(
                `${SUPPLIERS_API}/${supplierId}/statement?page=${page}&per_page=30&order_by=${orderBy}&start_date=${startDate}&end_date=${endDate}&all=${showAll}`,
                {
                    method: "GET",
                    headers: {
                        "content-type": "application/json",
                        Accept: "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const result = await response.json();

            if (result.success) {
                setStatementData(result);
            } else {
                setError("Failed to fetch statement data");
            }
        } catch (err) {
            console.error("Error fetching supplier statement:", err);
            setError("An error occurred while fetching statement data");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (supplierId) {
            fetchStatementData(currentPage);
        }
    }, [supplierId, currentPage, startDate, endDate, showAll, orderBy]);

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString();
    };

    if (loading && !statementData) {
        return (
            <div className="bg-white border border-orange-100 rounded-lg p-10 text-center">
                <Loader2 className="mx-auto mb-4 animate-spin text-orange-500" size={42} />
                <p className="text-gray-600">Loading statement data...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-white border border-red-100 rounded-lg p-6 text-center">
                <p className="text-red-600 font-medium">{error}</p>
            </div>
        );
    }

    if (!statementData) {
        return (
            <div className="bg-white border border-orange-100 rounded-lg p-6 text-center text-gray-600">
                No statement data available.
            </div>
        );
    }

    const { statement, paginated } = statementData;
    const transactions = paginated.data;
    const meta = paginated.meta;

    return (
        <>
            <div className="bg-white border border-orange-100 rounded-lg p-6 space-y-4">
                {/* Summary Section */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-orange-50 rounded-lg border border-orange-200">
                    {/* <div>
                        <label className="text-xs font-semibold text-gray-500 uppercase">Opening Outstanding</label>
                        <p className="text-lg font-bold text-gray-900">{formatCurrency(statement.opening_outstanding)}</p>
                    </div> */}
                    <div>
                        <label className="text-xs font-semibold text-gray-500 uppercase">Total Credit</label>
                        <p className="text-lg font-bold text-green-600">{formatCurrency(statement.total_cr)}</p>
                    </div>
                    <div>
                        <label className="text-xs font-semibold text-gray-500 uppercase">Total Debit</label>
                        <p className="text-lg font-bold text-red-600">{formatCurrency(statement.total_dr)}</p>
                    </div>
                    <div>
                        <label className="text-xs font-semibold text-gray-500 uppercase">Final Outstanding</label>
                        <p className="text-lg font-bold text-orange-600">{formatCurrency(statement.final_outstanding)}</p>
                    </div>
                </div>

                {/* Header with Print Button */}
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900">Supplier Statement</h2>
                        <p className="text-sm text-gray-500">
                            Statement for {statement.supplier.name}
                        </p>
                    </div>
                    <div className="flex gap-2">

                        <div>

                            <CustomBasicSelect data={[
                                {
                                    label: "Oldest first",
                                    value: "asc"
                                },
                                {
                                    label: "Newest first",
                                    value: "desc"
                                },
                            ]} value={orderBy} onChange={(value) => onChange((filters: any) => ({ ...filters, order_by: value }))} />
                        </div>
                        <Button
                            variant="outline"
                            onClick={() => setOpenPrintModal(true)}
                            disabled={!statementData.full || statementData.full.length === 0}
                        >
                            <Printer className="w-4 h-4 mr-2" />
                            Print
                        </Button>
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto rounded-md border border-gray-200">
                    <Table>
                        <TableHeader className="bg-orange-600 text-white hover:bg-orange-600">
                            <TableRow>
                                <TableHead className="font-semibold text-white">Date</TableHead>
                                <TableHead className="font-semibold text-white">Remarks</TableHead>
                                <TableHead className="text-center font-semibold text-white">Quantity</TableHead>
                                <TableHead className="text-right font-semibold text-white">Credit</TableHead>
                                <TableHead className="text-right font-semibold text-white">Debit</TableHead>
                                <TableHead className="text-right font-semibold text-white">Outstanding</TableHead>
                                <TableHead className="font-semibold text-white">Action By</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {transactions.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} className="text-center text-gray-500 py-8">
                                        No transactions available
                                    </TableCell>
                                </TableRow>
                            ) : (
                                transactions.map((transaction) => (
                                    <TableRow key={transaction.id} className="hover:bg-amber-50/50">
                                        <TableCell className="whitespace-nowrap">
                                            <div className="text-sm">{formatDate(transaction.date)}</div>
                                        </TableCell>
                                        <TableCell className="max-w-xs" title={transaction.remarks}>
                                            <div className="text-sm">{transaction.remarks}</div>
                                        </TableCell>
                                        <TableCell className="text-center">
                                            <span className="font-medium">{transaction.stock.imported_quantity}</span>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            {transaction.cr > 0 ? (
                                                <span className="font-semibold text-green-600">
                                                    {formatCurrency(transaction.cr)}
                                                </span>
                                            ) : (
                                                <span className="text-gray-400">-</span>
                                            )}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            {transaction.dr > 0 ? (
                                                <span className="font-semibold text-red-600">
                                                    {formatCurrency(transaction.dr)}
                                                </span>
                                            ) : (
                                                <span className="text-gray-400">-</span>
                                            )}
                                        </TableCell>

                                        <TableCell className="text-right">
                                            <span className="font-bold text-orange-600">
                                                {formatCurrency(transaction.outstanding)}
                                            </span>
                                        </TableCell>
                                        <TableCell>
                                            <TooltipProvider>
                                                <Tooltip>
                                                    <TooltipTrigger asChild>
                                                        <span className="cursor-help text-blue-600 hover:underline decoration-dashed decoration-blue-300 underline-offset-4">
                                                            {transaction.action_by.name}
                                                        </span>
                                                    </TooltipTrigger>
                                                    <TooltipContent className="bg-white p-3 shadow-xl border border-gray-100 rounded-lg">
                                                        <div className="space-y-1">
                                                            <p className="text-xs font-semibold text-gray-900 border-b pb-1 mb-1">User Details</p>
                                                            <p className="text-xs text-gray-600"><span className="font-medium">Name:</span> {transaction.action_by.name}</p>
                                                            <p className="text-xs text-gray-600"><span className="font-medium">Email:</span> {transaction.action_by.email}</p>
                                                            <p className="text-xs text-gray-600"><span className="font-medium">Phone:</span> {transaction.action_by.phone}</p>
                                                        </div>
                                                    </TooltipContent>
                                                </Tooltip>
                                            </TooltipProvider>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>

                {/* Pagination */}
                {meta.last_page > 1 && (
                    <div className="flex items-center justify-between border-t pt-4">
                        <button
                            onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                            disabled={currentPage === 1 || loading}
                            className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Previous
                        </button>
                        <span className="text-sm text-gray-600">
                            Page {meta.current_page} of {meta.last_page}
                        </span>
                        <button
                            onClick={() => setCurrentPage((prev) => Math.min(meta.last_page, prev + 1))}
                            disabled={currentPage === meta.last_page || loading}
                            className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Next
                        </button>
                    </div>
                )}
            </div>

            {/* Print View Modal */}
            {statementData && (
                <SupplierStatementPrintView
                    open={openPrintModal}
                    onClose={() => setOpenPrintModal(false)}
                    statementData={statementData}
                    supplierName={supplierName}
                />
            )}
        </>
    );
};

export default SupplierStatementView;
